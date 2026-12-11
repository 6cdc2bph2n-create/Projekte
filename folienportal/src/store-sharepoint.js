// Storage in a SharePoint document library through Microsoft Graph and SharePoint REST.
// Every call runs with the signed-in user's own rights: who may only read in SharePoint can only read here.
import { Auth } from './auth.js';
import { emptyManifest, nextVersion, versionFolder, FILE_NAMES } from './manifest.js';

const GRAPH = 'https://graph.microsoft.com/v1.0';
const CHUNK = 320 * 1024 * 16; // 5 MiB, a multiple of 320 KiB as Graph requires

export class SharePointStore {
  constructor(cfg) {
    this.cfg = cfg;
    this.auth = new Auth(cfg);
    this.kind = 'sharepoint';
    this.driveId = null;
    this.siteId = null;
  }

  async init({ interactive }) {
    if (!(await this.auth.init())) {
      if (!interactive) return null;
      await this.auth.login();
    }
    const site = new URL(this.cfg.siteUrl);
    const s = await this.g(`/sites/${site.host}:${site.pathname.replace(/\/$/, '')}`);
    this.siteId = s.id;
    const drives = await this.g(`/sites/${s.id}/drives?$select=id,name,webUrl`);
    const drive = drives.value.find((d) => d.name.toLowerCase() === this.cfg.library.toLowerCase());
    if (!drive) throw new Error(`Die Bibliothek „${this.cfg.library}“ gibt es auf ${this.cfg.siteUrl} nicht, oder du hast keinen Zugriff.`);
    this.driveId = drive.id;
    this.libraryUrl = drive.webUrl;
    const me = await this.g('/me?$select=displayName,mail,userPrincipalName');
    this.user = { name: me.displayName, email: me.mail || me.userPrincipalName };
    this.isAdmin = await this.canEdit();
    return { user: this.user, isAdmin: this.isAdmin };
  }

  async signOut() { await this.auth.logout(); }

  // ---------- HTTP helpers
  async g(path, { method = 'GET', body, headers = {}, kind = 'read', raw = false } = {}) {
    const token = await this.auth.graph(kind);
    const res = await fetch(path.startsWith('http') ? path : GRAPH + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body && !(body instanceof Blob) && !(body instanceof ArrayBuffer) ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body && !(body instanceof Blob) && !(body instanceof ArrayBuffer) ? JSON.stringify(body) : body,
    });
    if (raw) return res;
    if (!res.ok) throw await graphError(res);
    return res.status === 204 || res.status === 202 ? null : res.json();
  }

  async sp(path) {
    const token = await this.auth.sharepoint();
    const res = await fetch(this.cfg.siteUrl.replace(/\/$/, '') + path, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json;odata=nometadata' },
    });
    if (!res.ok) throw await graphError(res);
    return res.json();
  }

  item(path) { return `/drives/${this.driveId}/root:/${path.split('/').map(encodeURIComponent).join('/')}`; }

  // ---------- roles and recipients
  /** Admin = may edit items in the library (SharePoint group with "Bearbeiten"). */
  async canEdit() {
    try {
      const lib = encodeURIComponent(this.cfg.library.replace(/'/g, "''"));
      const p = await this.sp(`/_api/web/lists/getbytitle('${lib}')/EffectiveBasePermissions`);
      return (Number(p.Low) & 0x4) === 0x4; // EditListItems
    } catch (e) {
      console.warn('Rechteprüfung fehlgeschlagen', e);
      return false;
    }
  }

  async recipients() {
    const group = encodeURIComponent(this.cfg.userGroup.replace(/'/g, "''"));
    const res = await this.sp(`/_api/web/sitegroups/getbyname('${group}')/users?$select=Title,Email,PrincipalType`);
    const seen = new Set();
    return res.value
      .filter((u) => u.Email && !seen.has(u.Email.toLowerCase()) && seen.add(u.Email.toLowerCase()))
      .map((u) => ({ name: u.Title, email: u.Email, group: u.PrincipalType !== 1 }));
  }

  // ---------- manifest and files
  async manifest() {
    const res = await this.g(this.item(FILE_NAMES.manifest), { raw: true });
    if (res.status === 404) return { data: emptyManifest(), etag: null };
    if (!res.ok) throw await graphError(res);
    const meta = await res.json();
    const content = await fetch(meta['@microsoft.graph.downloadUrl']);
    return { data: await content.json(), etag: meta.eTag };
  }

  async file(version, kind) {
    const meta = await this.g(this.item(`${versionFolder(version)}/${FILE_NAMES[kind]}`));
    const res = await fetch(meta['@microsoft.graph.downloadUrl']);
    if (!res.ok) throw new Error(`Download fehlgeschlagen (${res.status}).`);
    return res.arrayBuffer();
  }

  async webUrl(version) {
    const meta = await this.g(this.item(`${versionFolder(version)}/${FILE_NAMES.pptx}`) + '?$select=webUrl');
    return meta.webUrl;
  }

  async upload(path, data, onProgress) {
    const blob = data instanceof Blob ? data : new Blob([data]);
    if (blob.size <= 4 * 1024 * 1024) {
      onProgress?.(blob.size, blob.size);
      return this.g(this.item(path) + ':/content?@microsoft.graph.conflictBehavior=fail', { method: 'PUT', body: blob, kind: 'write' });
    }
    const session = await this.g(this.item(path) + ':/createUploadSession', {
      method: 'POST', kind: 'write', body: { item: { '@microsoft.graph.conflictBehavior': 'fail' } },
    });
    let res;
    for (let start = 0; start < blob.size; start += CHUNK) {
      const end = Math.min(start + CHUNK, blob.size);
      res = await fetch(session.uploadUrl, { // pre-authorised URL: no Authorization header
        method: 'PUT',
        headers: { 'Content-Range': `bytes ${start}-${end - 1}/${blob.size}` },
        body: blob.slice(start, end),
      });
      if (!res.ok) throw await graphError(res);
      onProgress?.(end, blob.size);
    }
    return res.json();
  }

  /** Uploads both files into v{n}/ and then writes the manifest, guarded by its eTag. */
  async publish({ pptx, pdf, entry }, onProgress) {
    const { data, etag } = await this.manifest();
    const version = nextVersion(data);
    const folder = versionFolder(version);
    const total = pptx.size + pdf.size;
    await this.upload(`${folder}/${FILE_NAMES.pptx}`, pptx, (d) => onProgress?.(d / total));
    await this.upload(`${folder}/${FILE_NAMES.pdf}`, pdf, (d) => onProgress?.((pptx.size + d) / total));
    const full = { ...entry, version, publishedAt: new Date().toISOString(), publishedBy: this.user };
    const next = { ...data, versions: [...data.versions, full] };
    const body = new Blob([JSON.stringify(next, null, 2)], { type: 'application/json' });
    const res = await this.g(this.item(FILE_NAMES.manifest) + ':/content', {
      method: 'PUT', body, kind: 'write', raw: true, headers: etag ? { 'If-Match': etag } : {},
    });
    if (res.status === 412) throw new Error('Ein anderer Admin hat gerade parallel veröffentlicht. Bitte Seite neu laden und erneut versuchen.');
    if (!res.ok) throw await graphError(res);
    return full;
  }

  /** Converts a small PPTX to PDF on the server (Graph limit: 2 MB). Uploads to a temp name and deletes it again. */
  async convertToPdf(pptx) {
    const tmp = `_tmp/${Date.now()}.pptx`;
    const item = await this.upload(tmp, pptx);
    try {
      const res = await this.g(`/drives/${this.driveId}/items/${item.id}/content?format=pdf`, { raw: true, kind: 'write' });
      if (!res.ok) throw await graphError(res);
      return new Blob([await res.arrayBuffer()], { type: 'application/pdf' });
    } finally {
      await this.g(`/drives/${this.driveId}/items/${item.id}`, { method: 'DELETE', kind: 'write' }).catch(() => {});
    }
  }

  // ---------- notifications
  async sendMail({ subject, html, recipients }) {
    const batches = [];
    for (let i = 0; i < recipients.length; i += 450) batches.push(recipients.slice(i, i + 450));
    for (const batch of batches) {
      await this.g('/me/sendMail', {
        method: 'POST', kind: 'mail',
        body: {
          message: {
            subject,
            body: { contentType: 'HTML', content: html },
            toRecipients: [{ emailAddress: { address: this.user.email } }],
            bccRecipients: batch.map((r) => ({ emailAddress: { address: r.email, name: r.name } })),
          },
          saveToSentItems: true,
        },
      });
    }
    return `${recipients.length} Empfänger in ${batches.length} E-Mail${batches.length > 1 ? 's' : ''} (BCC)`;
  }

  async postTeams({ subject, html }) {
    if (!this.cfg.teamId || !this.cfg.channelId) throw new Error('Team- und Kanal-ID fehlen in config.js.');
    await this.g(`/teams/${this.cfg.teamId}/channels/${encodeURIComponent(this.cfg.channelId)}/messages`, {
      method: 'POST', kind: 'teams', body: { subject, body: { contentType: 'html', content: html } },
    });
    return 'Beitrag im Teams-Kanal veröffentlicht';
  }
}

async function graphError(res) {
  let msg = `${res.status} ${res.statusText}`;
  try {
    const j = await res.json();
    msg = j.error?.message || j['odata.error']?.message?.value || j.error_description || msg;
  } catch { /* not JSON */ }
  const hint = res.status === 401 ? ' Bitte neu anmelden.'
    : res.status === 403 ? ' Dir fehlt dafür die Berechtigung in SharePoint.'
      : '';
  const err = new Error(msg + hint);
  err.status = res.status;
  return err;
}

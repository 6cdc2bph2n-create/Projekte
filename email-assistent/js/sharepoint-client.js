/* EA.sp – schlanker Client für die SharePoint-REST-API (gleiche Herkunft, Cookie-Anmeldung) */
(function (EA) {
  'use strict';

  const ACCEPT = 'application/json;odata=nometadata';
  let siteUrl = '';
  let digest = { value: '', expires: 0 };
  const entityTypes = {};

  const isSharePointHost = () => /\.sharepoint(-df)?\.(com|de|cn|us)$/i.test(location.hostname);

  /** Web-URL der Site bestimmen: Konfiguration → _spPageContextInfo → aus dem Pfad ableiten */
  function detectSiteUrl(configured) {
    if (configured) return configured.replace(/\/+$/, '');
    const ctx = window._spPageContextInfo;
    if (ctx && ctx.webAbsoluteUrl) return ctx.webAbsoluteUrl;
    const path = decodeURIComponent(location.pathname);
    const cut = path.search(/\/(SiteAssets|SitePages|Shared Documents|Freigegebene Dokumente|Lists|Forms|Style Library|_layouts)(\/|$)/i);
    if (cut >= 0) return location.origin + path.slice(0, cut);
    const m = /^\/(sites|teams)\/[^/]+/i.exec(path);
    return location.origin + (m ? m[0] : '');
  }

  function setSite(url) { siteUrl = url; digest = { value: '', expires: 0 }; }
  const getSite = () => siteUrl;
  const listPath = (title) => `/_api/web/lists/getbytitle('${String(title).replace(/'/g, "''")}')`;

  async function getDigest() {
    if (digest.value && Date.now() < digest.expires) return digest.value;
    const res = await fetch(siteUrl + '/_api/contextinfo', {
      method: 'POST', credentials: 'include', headers: { Accept: ACCEPT },
    });
    if (!res.ok) throw new Error(`Anmeldetoken (contextinfo) nicht erhalten: HTTP ${res.status}`);
    const json = await res.json();
    const info = json.d ? json.d.GetContextWebInformation : json;
    digest = {
      value: info.FormDigestValue,
      expires: Date.now() + Math.max(60, (info.FormDigestTimeoutSeconds || 1800) - 60) * 1000,
    };
    return digest.value;
  }

  /**
   * Allgemeiner Aufruf. opts: { method, body, json, headers, raw }
   * raw:true → Response zurück (für Binärdaten)
   */
  async function request(path, opts) {
    opts = opts || {};
    const method = opts.method || 'GET';
    const headers = Object.assign({ Accept: ACCEPT }, opts.headers || {});
    let body = opts.body;
    if (opts.json !== undefined) { body = JSON.stringify(opts.json); headers['Content-Type'] = ACCEPT; }
    if (method !== 'GET') headers['X-RequestDigest'] = await getDigest();
    const url = /^https?:/i.test(path) ? path : siteUrl + path;
    let res = await fetch(url, { method, headers, body, credentials: 'include' });
    if (res.status === 403 && method !== 'GET' && !opts._retried) {
      // abgelaufenes Digest → einmal erneuern
      digest = { value: '', expires: 0 };
      return request(path, Object.assign({}, opts, { _retried: true }));
    }
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try { const j = await res.json(); msg += ': ' + ((j['odata.error'] && j['odata.error'].message.value) || (j.error && j.error.message && (j.error.message.value || j.error.message)) || ''); } catch (e) { /* kein JSON */ }
      const err = new Error(msg); err.status = res.status; throw err;
    }
    if (opts.raw) return res;
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function ping() {
    const r = await request('/_api/web?$select=Title,Url');
    return r;
  }

  async function entityType(list) {
    if (entityTypes[list]) return entityTypes[list];
    const r = await request(listPath(list) + '?$select=ListItemEntityTypeFullName');
    entityTypes[list] = r.ListItemEntityTypeFullName;
    return entityTypes[list];
  }

  async function getItems(list, query) {
    let url = listPath(list) + '/items' + (query ? '?' + query : '');
    let all = [];
    while (url) {
      const r = await request(url);
      all = all.concat(r.value || []);
      url = r['odata.nextLink'] || r['@odata.nextLink'] || null;
    }
    return all;
  }

  /** JSON-Light (odata=nometadata) braucht in SharePoint Online kein __metadata.type */
  async function addItem(list, fields) {
    return request(listPath(list) + '/items', { method: 'POST', json: fields });
  }

  async function updateItem(list, id, fields) {
    return request(`${listPath(list)}/items(${id})`, {
      method: 'POST', json: fields, headers: { 'X-HTTP-Method': 'MERGE', 'IF-MATCH': '*' },
    });
  }

  async function deleteItem(list, id) {
    return request(`${listPath(list)}/items(${id})`, { method: 'POST', headers: { 'X-HTTP-Method': 'DELETE', 'IF-MATCH': '*' } });
  }

  async function listAttachments(list, id) {
    const r = await request(`${listPath(list)}/items(${id})/AttachmentFiles`);
    return r.value || [];
  }

  async function addAttachment(list, id, fileName, arrayBuffer) {
    const name = encodeURIComponent(String(fileName).replace(/'/g, "''"));
    return request(`${listPath(list)}/items(${id})/AttachmentFiles/add(FileName='${name}')`, {
      method: 'POST', body: arrayBuffer, headers: { 'Content-Type': 'application/octet-stream' },
    });
  }

  async function deleteAttachment(list, id, fileName) {
    const name = encodeURIComponent(String(fileName).replace(/'/g, "''"));
    return request(`${listPath(list)}/items(${id})/AttachmentFiles('${name}')`, {
      method: 'POST', headers: { 'X-HTTP-Method': 'DELETE', 'IF-MATCH': '*' },
    });
  }

  async function getAttachmentBytes(list, id, fileName) {
    const name = encodeURIComponent(String(fileName).replace(/'/g, "''"));
    const res = await request(`${listPath(list)}/items(${id})/AttachmentFiles('${name}')/$value`, { raw: true, headers: { Accept: '*/*' } });
    return new Uint8Array(await res.arrayBuffer());
  }

  /** Datei aus einer Dokumentbibliothek (absolute oder serverrelative URL) laden */
  async function getFileBytes(url) {
    let u = String(url || '').trim();
    if (!u) throw new Error('Keine URL angegeben');
    if (u.startsWith('/')) u = location.origin + u;
    const target = new URL(u, location.href);
    let res;
    if (isSharePointHost() && target.origin === location.origin && !/[?&](web=1|e=)/.test(target.search) && !/\/:[a-z]:\//i.test(target.pathname)) {
      // serverrelativer Pfad über REST → zuverlässig auch bei Sonderzeichen
      const rel = decodeURIComponent(target.pathname).replace(/'/g, "''");
      res = await request(`/_api/web/GetFileByServerRelativePath(decodedurl='${encodeURIComponent(rel)}')/$value`, { raw: true, headers: { Accept: '*/*' } });
    } else {
      res = await fetch(target.href, { credentials: 'include' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    }
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html')) throw new Error('Die URL liefert eine Webseite statt einer Datei (Freigabelink?). Bitte den direkten Pfad zur PDF angeben.');
    return new Uint8Array(await res.arrayBuffer());
  }

  EA.sp = {
    isSharePointHost, detectSiteUrl, setSite, getSite, getDigest, request, ping, entityType,
    getItems, addItem, updateItem, deleteItem, listAttachments, addAttachment, deleteAttachment,
    getAttachmentBytes, getFileBytes,
  };
})(window.EA = window.EA || {});

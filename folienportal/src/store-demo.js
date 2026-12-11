// Demo storage: same interface as SharePointStore, kept in this browser's IndexedDB.
// Lets you try every function without a Microsoft 365 tenant. Nothing is sent anywhere.
import { kv } from './idb.js';
import { emptyManifest, nextVersion } from './manifest.js';

const FIRST = ['Anna', 'Ben', 'Clara', 'David', 'Elif', 'Felix', 'Greta', 'Hannes', 'Ida', 'Jonas', 'Karla', 'Luis', 'Mara', 'Noah', 'Olga', 'Paul', 'Rita', 'Sami'];
const LAST = ['Becker', 'Schulz', 'Wagner', 'Hoffmann', 'Koch', 'Richter', 'Klein', 'Wolf', 'Neumann', 'Braun', 'Krüger'];

export class DemoStore {
  constructor() {
    this.kind = 'demo';
    this.db = kv('folienportal-demo');
    this.isAdmin = localStorage.getItem('folienportal-demo-role') !== 'user';
    this.user = this.isAdmin
      ? { name: 'Demo-Admin', email: 'admin@example.com' }
      : { name: 'Demo-User', email: 'user@example.com' };
    this.libraryUrl = null;
  }

  async init() { return { user: this.user, isAdmin: this.isAdmin }; }
  async signOut() {}

  setRole(admin) {
    localStorage.setItem('folienportal-demo-role', admin ? 'admin' : 'user');
    location.reload();
  }

  async recipients() {
    return Array.from({ length: 199 }, (_, i) => {
      const f = FIRST[i % FIRST.length], l = LAST[(i * 7) % LAST.length];
      return { name: `${f} ${l}`, email: `${f}.${l}${i + 1}@example.com`.toLowerCase().replace('ü', 'ue') };
    });
  }

  async manifest() {
    return { data: (await this.db.get('manifest')) || emptyManifest(), etag: null };
  }

  async file(version, kind) {
    const buf = await this.db.get(`v${version}:${kind}`);
    if (!buf) throw new Error(`Datei für Version ${version} fehlt im Demo-Speicher.`);
    return buf;
  }

  async webUrl() { return null; }

  async publish({ pptx, pdf, entry }, onProgress) {
    if (!this.isAdmin) { const e = new Error('Nur Admins dürfen veröffentlichen (403).'); e.status = 403; throw e; }
    const { data } = await this.manifest();
    const version = nextVersion(data);
    onProgress?.(0.2);
    await this.db.set(`v${version}:pptx`, await pptx.arrayBuffer());
    onProgress?.(0.6);
    await this.db.set(`v${version}:pdf`, await pdf.arrayBuffer());
    const full = { ...entry, version, publishedAt: new Date().toISOString(), publishedBy: this.user };
    await this.db.set('manifest', { ...data, versions: [...data.versions, full] });
    onProgress?.(1);
    return full;
  }

  async convertToPdf() { throw new Error('Im Demo-Modus gibt es keine Server-Umwandlung. Bitte das PDF selbst auswählen.'); }

  async sendMail({ recipients }) {
    await new Promise((r) => setTimeout(r, 400));
    return `Demo: E-Mail an ${recipients.length} Empfänger (BCC) wäre jetzt versendet worden`;
  }

  async postTeams() {
    await new Promise((r) => setTimeout(r, 300));
    return 'Demo: Beitrag im Teams-Kanal wäre jetzt veröffentlicht worden';
  }
}

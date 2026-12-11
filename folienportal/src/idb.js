// Tiny IndexedDB key-value helper.
export function kv(dbName, store = 'kv') {
  let dbp;
  const db = () => (dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(dbName, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
  const run = async (mode, fn) => {
    const d = await db();
    return new Promise((resolve, reject) => {
      const tx = d.transaction(store, mode);
      const req = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(req?.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('IndexedDB abgebrochen'));
    });
  };
  return {
    get: (k) => run('readonly', (s) => s.get(k)),
    set: (k, v) => run('readwrite', (s) => s.put(v, k)),
    del: (k) => run('readwrite', (s) => s.delete(k)),
    keys: () => run('readonly', (s) => s.getAllKeys()),
  };
}

/** Caches downloaded files per version so a reload does not fetch 2 × ~20 MB again. */
export class FileCache {
  constructor(scope) { this.db = kv('folienportal-cache-' + scope); }
  async get(version, kind) {
    try { return await this.db.get(`${version}:${kind}`); } catch { return undefined; }
  }
  async put(version, kind, buf, keepVersions) {
    try {
      await this.db.set(`${version}:${kind}`, buf);
      for (const k of await this.db.keys()) {
        if (!keepVersions.includes(Number(String(k).split(':')[0]))) await this.db.del(k);
      }
    } catch (e) { console.warn('Cache nicht verfügbar', e); }
  }
}

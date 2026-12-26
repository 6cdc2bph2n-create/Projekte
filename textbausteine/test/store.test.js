const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Store } = require('../src/store.js');

test('Speichert, lädt und legt kaputte Dateien beiseite', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-'));
  const store = new Store(dir);
  const data = store.load();
  assert.ok(data.entries.length > 0, 'Beispiele beim ersten Start');
  data.entries.push({ id: 'x', title: 'Neu', text: 'Hallo', categoryId: null, tags: [] });
  store.save(data);
  assert.equal(new Store(dir).load().entries.at(-1).title, 'Neu');

  fs.writeFileSync(store.file, '{kaputt');
  const fresh = store.load();
  assert.ok(Array.isArray(fresh.entries));
  assert.ok(fs.readdirSync(dir).some((f) => f.includes('.defekt-')), 'Kaputte Datei wurde gesichert');
});

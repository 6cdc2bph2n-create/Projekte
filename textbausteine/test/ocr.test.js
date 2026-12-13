// Echte Texterkennung (dauert einige Sekunden).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ocr = require('../src/ocr.js');
const { splitOcr } = require('../src/renderer/split.js');

test('Erkennt die Prompts im Beispielbild', { timeout: 120000 }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-ocr-'));
  try {
    const page = await ocr.recognize(fs.readFileSync(path.join(__dirname, 'fixtures/prompts.png')), dir);
    const titles = splitOcr(page).map((c) => c.title);
    assert.deepEqual(titles.slice(1), ['Kurz und klar', 'Freundlicher Ton', 'Absage', 'Betreffzeile', 'Übersetzung']);
  } finally {
    await ocr.shutdown();
  }
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { splitOcr, splitText, suggestCategory } = require('../src/renderer/split.js');

test('Bild mit fünf Prompts in Absätzen und zwei Kästen nebeneinander', () => {
  const chunks = splitOcr(require('./fixtures/prompts.ocr.json'));
  assert.deepEqual(chunks.map((c) => c.title), [
    '5 Prompts für bessere E-Mails', 'Kurz und klar', 'Freundlicher Ton', 'Absage', 'Betreffzeile', 'Übersetzung',
  ]);
  assert.equal(chunks[0].selected, false, 'Überschrift des Bildes ist nicht vorausgewählt');
  assert.ok(chunks.slice(1).every((c) => c.selected));
  assert.equal(chunks[4].text, 'Gib mir fünf kurze Betreffzeilen für diese E-Mail, maximal sechs Wörter.');
  assert.equal(chunks[5].text, 'Translate this email into English and keep the formal tone.');
});

test('Text mit Nummerierung', () => {
  const chunks = splitText('1. Fasse den Text zusammen.\n2. Übersetze ins Englische.\n3) Finde Fehler im Text.');
  assert.deepEqual(chunks.map((c) => c.text), ['Fasse den Text zusammen.', 'Übersetze ins Englische.', 'Finde Fehler im Text.']);
});

test('Text mit Leerzeilen und Überschriften', () => {
  const chunks = splitText('Prompt 1: Ideen\nSammle zehn Ideen für einen Blogartikel über Kaffee.\n\nPrompt 2: Gliederung\nErstelle eine Gliederung mit fünf Abschnitten.');
  assert.deepEqual(chunks.map((c) => [c.title, c.text]), [
    ['Ideen', 'Sammle zehn Ideen für einen Blogartikel über Kaffee.'],
    ['Gliederung', 'Erstelle eine Gliederung mit fünf Abschnitten.'],
  ]);
});

test('Aufzählung nach Doppelpunkt bleibt in einem Baustein', () => {
  const chunks = splitText('Prüfe den Text auf:\n- Rechtschreibung\n- Stil\n- Länge');
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].text, 'Prüfe den Text auf:\n- Rechtschreibung\n- Stil\n- Länge');
});

test('Silbentrennung und Bindestrich-Wörter', () => {
  const [c] = splitText('Bitte formuliere eine Termin-\nanfrage per E-\nMail.');
  assert.equal(c.text, 'Bitte formuliere eine Terminanfrage per E-Mail.');
});

test('Kategorie-Vorschlag anhand ähnlicher Einträge', () => {
  const categories = [{ id: 'mail', name: 'E-Mail' }, { id: 'code', name: 'Programmierung' }];
  const entries = [
    { categoryId: 'mail', title: 'Absage', text: 'Formuliere eine höfliche Absage auf die Anfrage per Mail.' },
    { categoryId: 'code', title: 'Code prüfen', text: 'Prüfe diesen Python-Code auf Fehler und erkläre sie.' },
  ];
  assert.equal(suggestCategory('Erkläre die Fehler in diesem Code', entries, categories), 'code');
  assert.equal(suggestCategory('Schreibe eine höfliche Absage', entries, categories), 'mail');
  assert.equal(suggestCategory('Wie wird das Wetter morgen', entries, categories), null);
});

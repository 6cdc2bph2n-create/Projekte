// Baut Terminplaner2.html: eine einzige Datei mit Oberfläche, Logik und PowerShell-Skripten.
// Aufruf: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const lies = (p) => readFileSync(join(hier, 'src', p), 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
const sicher = (name, text, muster) => {
  if (muster.test(text)) throw new Error(`${name} enthält ${muster}, das würde den Einbettungs-Block beenden.`);
  return text;
};

const gemeinsam = lies('ps/Gemeinsam.ps1').trimEnd();
const ps = (datei) => {
  const t = lies(datei);
  if (!t.includes('#__GEMEINSAM__') || !t.includes('__DATEN__')) throw new Error(`${datei}: Platzhalter fehlen.`);
  return sicher(datei, t.replace('#__GEMEINSAM__', () => gemeinsam), /<\/script/i);
};

let html = lies('index.html');
const ersetze = (marke, inhalt) => {
  if (!html.includes(marke)) throw new Error(`Marke ${marke} fehlt in index.html`);
  html = html.replace(marke, () => inhalt);
};
ersetze('<link rel="stylesheet" href="app.css">', `<style>\n${sicher('app.css', lies('app.css'), /<\/style/i)}</style>`);
ersetze('<!--PS-KALENDER-->', '\n' + ps('ps/Kalender-lesen.ps1'));
ersetze('<!--PS-SENDEN-->', '\n' + ps('ps/Senden.ps1'));
ersetze('<script src="logik.js"></script>', `<script>\n${sicher('logik.js', lies('logik.js'), /<\/script/i)}</script>`);
ersetze('<script src="app.js"></script>', `<script>\n${sicher('app.js', lies('app.js'), /<\/script/i)}</script>`);

writeFileSync(join(hier, 'Terminplaner2.html'), html, 'utf8');
console.log(`Terminplaner2.html geschrieben (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB).`);

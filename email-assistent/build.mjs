// Bündelt index.html mit allen CSS- und JS-Dateien zu einer einzigen, selbsttragenden Datei:
//   node build.mjs  ->  dist/EmailAssistent.aspx  (für SharePoint)  und  dist/EmailAssistent.html  (lokal)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');
const safeScript = (src) => src.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');

let html = read('index.html');
html = html.replace(/<link rel="stylesheet" href="\.\/([^"]+)">/g, (_, p) => `<style>\n${read(p)}\n</style>`);
html = html.replace(/<script src="\.\/([^"]+)"><\/script>/g, (_, p) => `<script>\n${safeScript(read(p))}\n</script>`);
if (/href="\.\/|src="\.\//.test(html)) throw new Error('Eine lokale Referenz wurde nicht eingebettet');

const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
html = html.replace('<head>', `<head>\n<!-- E-Mail-Assistent · gebündelt ${stamp} · Quelle: index.html, css/, js/, vendor/, seed/ -->`);

mkdirSync(join(here, 'dist'), { recursive: true });
writeFileSync(join(here, 'dist/EmailAssistent.html'), html);
writeFileSync(join(here, 'dist/EmailAssistent.aspx'), html);
console.log(`dist/EmailAssistent.aspx + .html geschrieben (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);

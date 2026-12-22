// Bündelt index.html mit Stilen, Skripten und Bausteinen in eine Datei:
// node build.mjs  ->  dist/Arbeitsplatz.html (läuft per Doppelklick, ohne Server)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

const safeScript = (src) => src.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--').replace(/\uFFFD/g, '\\uFFFD'); // U+FFFD steht in pdf-lib nur in Zeichenketten
const rawAsset = (name) => {
  const src = read('vendor/' + name);
  if (/<\/script|<!--/i.test(src)) throw new Error(name + ' kann nicht roh eingebettet werden');
  return `<script type="text/plain" id="asset:${name}">${src}</script>`;
};
const binAsset = (name) => `<script type="text/plain" id="asset:${name}">${readFileSync(join(here, 'vendor', name)).toString('base64')}</script>`;

const baseCss = [read('tokens.css'), read('base.css'), read('app.css').replace(/^@import url\([^)]*\);\s*$/gm, '')].join('\n');
const scripts = ['parameter.ps1', 'netzwerk.ps1', 'software.ps1'].map((n) => {
  const src = read('skripte/' + n);
  if (/<\/script|<!--/i.test(src)) throw new Error(n + ' kann nicht roh eingebettet werden');
  return `<script type="text/plain" id="asset:${n}">${src}</script>`;
});
const assets = () => [
  binAsset('qpdf.wasm'), rawAsset('pdf.min.mjs'), rawAsset('pdf.worker.min.mjs'),
  rawAsset('tesseract-core-simd-lstm.wasm.js'), rawAsset('tesseract-worker.min.js'),
  binAsset('deu.traineddata.gz'), binAsset('eng.traineddata.gz'),
  ...scripts,
].join('\n');
mkdirSync(join(here, 'dist'), { recursive: true });
const assetBlock = assets();

{
let html = read('index.html');
const css = baseCss;
html = html.replace('<link rel="stylesheet" href="./app.css">', () => `<style>\n${css}\n</style>`);
html = html.replace(/<script src="\.\/([^"]+)"><\/script>/g, (_, p) => {
  let src = read(p);
  return `<script>\n${safeScript(src)}\n</script>`;
});
html = html.replace('</body>', () => assetBlock + '\n</body>');
if (/href="\.\/|src="\.\//.test(html)) throw new Error('eine lokale Referenz blieb ungebündelt');
writeFileSync(join(here, 'dist', 'Arbeitsplatz.html'), html);
console.log('dist/Arbeitsplatz.html', (Buffer.byteLength(html) / 1024 / 1024).toFixed(1) + ' MB');
}

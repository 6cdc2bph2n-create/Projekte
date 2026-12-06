// Bündelt index.html mit Stilen, Skripten und Bausteinen in eine Datei:
// node build.mjs  ->  dist/Arbeitsplatz.html (Loom) plus je eine Datei für die Varianten Werkbank und Nachtschicht
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

const safeScript = (src) => src.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const rawAsset = (name) => {
  const src = read('vendor/' + name);
  if (/<\/script|<!--/i.test(src)) throw new Error(name + ' kann nicht roh eingebettet werden');
  return `<script type="text/plain" id="asset:${name}">${src}</script>`;
};
const binAsset = (name) => `<script type="text/plain" id="asset:${name}">${readFileSync(join(here, 'vendor', name)).toString('base64')}</script>`;

const LOOM_FONTS = 'https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Hanken+Grotesk:wght@400;500&family=DM+Mono:wght@400;500&display=swap';
const builds = [
  { out: 'Arbeitsplatz.html' },
  { out: 'Arbeitsplatz-Werkbank.html', css: 'varianten/werkbank.css', fonts: 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap' },
  { out: 'Arbeitsplatz-Nachtschicht.html', css: 'varianten/nachtschicht.css', fonts: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;600&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap' },
];
const baseCss = [read('tokens.css'), read('base.css'), read('app.css').replace(/^@import url\([^)]*\);\s*$/gm, '')].join('\n');
const pdfScript = read('skripte/parameter.ps1');
if (/<\/script|<!--/i.test(pdfScript)) throw new Error('parameter.ps1 kann nicht roh eingebettet werden');
const assets = () => [
  binAsset('qpdf.wasm'), rawAsset('pdf.min.mjs'), rawAsset('pdf.worker.min.mjs'),
  rawAsset('tesseract-core-simd-lstm.wasm.js'), rawAsset('tesseract-worker.min.js'),
  binAsset('deu.traineddata.gz'), binAsset('eng.traineddata.gz'),
  `<script type="text/plain" id="asset:parameter.ps1">${pdfScript}</script>`,
].join('\n');
mkdirSync(join(here, 'dist'), { recursive: true });
const assetBlock = assets();

for (const b of builds) {
let html = read('index.html');
if (b.fonts) {
  if (!html.includes(LOOM_FONTS)) throw new Error('Schriftlink nicht gefunden');
  html = html.replace(LOOM_FONTS, b.fonts);
}
const css = b.css ? baseCss + '\n' + read(b.css) : baseCss;
html = html.replace('<link rel="stylesheet" href="./app.css">', () => `<style>\n${css}\n</style>`);
html = html.replace(/<script src="\.\/([^"]+)"><\/script>/g, (_, p) => {
  let src = read(p);
  if (p === 'app.js') {
    const before = src;
    src = src.replace("const INITIATIVEN_URL = '../initiativen/index.html';", "const INITIATIVEN_URL = '../../initiativen/dist/Initiativenplanung.html';");
    if (src === before) throw new Error('Initiativen-Link nicht gefunden');
  }
  return `<script>\n${safeScript(src)}\n</script>`;
});
html = html.replace('</body>', () => assetBlock + '\n</body>');
if (/href="\.\/|src="\.\//.test(html)) throw new Error('eine lokale Referenz blieb ungebündelt');
writeFileSync(join(here, 'dist', b.out), html);
console.log('dist/' + b.out, (Buffer.byteLength(html) / 1024 / 1024).toFixed(1) + ' MB');
}

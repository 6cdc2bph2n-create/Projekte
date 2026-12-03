// Bundles index.html, its stylesheets and scripts into self-contained files:
// node build.mjs  ->  dist/Initiativenplanung.html (Loom) plus one file per design variant
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

const LOOM_FONTS = 'https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Hanken+Grotesk:wght@400;500&family=DM+Mono:wght@400;500&display=swap';
const builds = [
  { out: 'Initiativenplanung.html' },
  { out: 'Initiativenplanung-Specimen.html', css: 'varianten/specimen.css', fonts: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400&family=Geist:wght@400;500&family=Geist+Mono:wght@400&display=swap' },
  { out: 'Initiativenplanung-Manifesto.html', css: 'varianten/manifesto.css', fonts: 'https://fonts.googleapis.com/css2?family=Anton&family=Public+Sans:wght@400;500;600&display=swap' },
];

const safeScript = (src) => src.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const base = [read('tokens.css'), read('base.css'), read('app.css').replace(/^@import url\([^)]*\);\s*$/gm, '')].join('\n');
mkdirSync(join(here, 'dist'), { recursive: true });

for (const b of builds) {
  const css = b.css ? base + '\n' + read(b.css) : base;
  let html = read('index.html');
  if (b.fonts) {
    if (!html.includes(LOOM_FONTS)) throw new Error('font link not found');
    html = html.replace(LOOM_FONTS, b.fonts);
  }
  html = html.replace('<link rel="stylesheet" href="./app.css">', () => `<style>\n${css}\n</style>`);
  html = html.replace(/<script src="\.\/([^"]+)"><\/script>/g, (_, p) => `<script>\n${safeScript(read(p))}\n</script>`);
  if (/href="\.\/|src="\.\//.test(html)) throw new Error('a local reference was left unbundled');
  writeFileSync(join(here, 'dist', b.out), html);
  console.log('dist/' + b.out, (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB');
}

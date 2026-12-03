// Bundles index.html, its stylesheets and scripts into one self-contained file:
// node build.mjs  ->  dist/Initiativenplanung.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

const css = [read('tokens.css'), read('base.css'), read('app.css').replace(/^@import url\([^)]*\);\s*$/gm, '')].join('\n');
const safeScript = (src) => src.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');

let html = read('index.html');
html = html.replace('<link rel="stylesheet" href="./app.css">', () => `<style>\n${css}\n</style>`);
html = html.replace(/<script src="\.\/([^"]+)"><\/script>/g, (_, p) => `<script>\n${safeScript(read(p))}\n</script>`);

if (/href="\.\/|src="\.\//.test(html)) throw new Error('a local reference was left unbundled');
mkdirSync(join(here, 'dist'), { recursive: true });
writeFileSync(join(here, 'dist', 'Initiativenplanung.html'), html);
console.log('dist/Initiativenplanung.html', (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB');

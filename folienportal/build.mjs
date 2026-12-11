// node build.mjs  ->  dist/Folienportal.html (one self-contained file) plus config and starter scripts.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');
const dist = join(here, 'dist');
mkdirSync(dist, { recursive: true });

const js = await build({
  entryPoints: [join(here, 'src/main.js')],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  write: false,
  legalComments: 'none',
  logLevel: 'warning',
});
const appJs = js.outputFiles[0].text;
if (/<\/script/i.test(appJs)) throw new Error('bundle contains </script');

const css = [read('tokens.css'), read('base.css'), read('app.css').replace(/^@import url\([^)]*\);\s*$/gm, '')].join('\n');
const worker = read('node_modules/pdfjs-dist/build/pdf.worker.min.mjs')
  .replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');

let html = read('index.html');
html = html.replace('<link rel="stylesheet" href="./app.css">', () => `<style>\n${css}\n</style>`);
html = html.replace('<script type="module" src="./src/main.js"></script>', () =>
  `<script type="text/plain" id="pdf-worker">${worker}</script>\n<script type="module">\n${appJs}\n</script>`);
if (/href="\.\/(?!config)|src="\.\/(?!config)/.test(html)) throw new Error('a local reference was left unbundled');
writeFileSync(join(dist, 'Folienportal.html'), html);
console.log('dist/Folienportal.html', (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB');

copyFileSync(join(here, 'config.example.js'), join(dist, 'config.example.js'));
if (!existsSync(join(dist, 'config.js'))) copyFileSync(join(here, 'config.example.js'), join(dist, 'config.js'));
for (const f of ['start.ps1', 'Folienportal-starten.cmd']) copyFileSync(join(here, f), join(dist, f));

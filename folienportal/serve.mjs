// node serve.mjs  ->  serves dist/ on http://localhost:8765 (macOS/Linux and tests; Windows uses start.ps1)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), 'dist');
const port = Number(process.env.PORT || 8765);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json' };

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
  if (!path || path === 'index.html') path = 'Folienportal.html';
  const file = normalize(join(root, path));
  if (!file.startsWith(root) || /\.(ps1|cmd)$/.test(file)) { res.writeHead(404).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(port, 'localhost', () => console.log(`Folienportal: http://localhost:${port}`));

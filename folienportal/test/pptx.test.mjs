// node --test test/  — needs python3 with python-pptx and LibreOffice (soffice) on PATH.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { readDeck, keepSlides, parseRange, parseRels, resolveTarget } from '../src/pptx.js';

const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'folienportal-'));
const deckPath = join(tmp, 'deck.pptx');

before(() => {
  execFileSync('python3', [join(here, 'make_deck.py'), deckPath, '100', 'v1']);
});

const load = async () => JSZip.loadAsync(readFileSync(deckPath));

async function subset(numbers) {
  const zip = await load();
  const { slides } = await readDeck(zip);
  await keepSlides(zip, numbers.map((n) => slides[n - 1].part));
  const out = join(tmp, `subset-${numbers.join('_')}.pptx`);
  writeFileSync(out, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  return { out, zip };
}

const pyInspect = (file) => JSON.parse(execFileSync('python3', ['-c', `
import json, sys
from pptx import Presentation
p = Presentation(sys.argv[1])
print(json.dumps([{"title": s.shapes.title.text if s.shapes.title else "",
  "notes": s.notes_slide.notes_text_frame.text if s.has_notes_slide else None,
  "hidden": s._element.get("show") == "0"} for s in p.slides]))
`, file]).toString());

test('readDeck lists 100 slides in order with titles and the hidden flag', async () => {
  const { slides, size } = await readDeck(await load());
  assert.equal(slides.length, 100);
  assert.equal(slides[0].title, 'Folie 1: Thema A (v1)');
  assert.equal(slides[99].title, 'Folie 100: Thema V (v1)');
  assert.equal(slides.filter((s) => s.hidden).map((s) => s.no).join(), '7');
  assert.ok(size.cx > size.cy);
});

test('keepSlides keeps the chosen slides in order, with notes', async () => {
  const pick = [1, 5, 40, 41, 42, 100];
  const { out } = await subset(pick);
  const info = pyInspect(out);
  assert.deepEqual(info.map((s) => s.title), pick.map((n) => `Folie ${n}: Thema ${String.fromCharCode(65 + (n - 1) % 26)} (v1)`));
  assert.equal(info[4].notes, 'Sprechernotiz zu Folie 42');
  assert.equal(info[0].notes, null);
});

test('package has no dangling relationships, orphans or stale content types', async () => {
  const { zip } = await subset([2, 3, 10]);
  const files = new Set(Object.keys(zip.files).filter((p) => !zip.files[p].dir));
  for (const relsPath of [...files].filter((p) => p.endsWith('.rels'))) {
    const owner = relsPath === '_rels/.rels' ? '' : relsPath.replace(/_rels\/([^/]+)\.rels$/, '$1');
    for (const r of parseRels(await zip.file(relsPath).async('string'))) {
      if (r.external) continue;
      assert.ok(files.has(resolveTarget(owner, r.target)), `${relsPath} -> ${r.target} fehlt`);
    }
  }
  assert.equal([...files].filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p)).length, 3);
  assert.equal([...files].filter((p) => /^ppt\/media\//.test(p)).length, 1, 'only the picture of slide 10 stays');
  const ct = await zip.file('[Content_Types].xml').async('string');
  for (const m of ct.matchAll(/PartName="\/([^"]+)"/g)) assert.ok(files.has(m[1]), `Override für ${m[1]} ohne Teil`);
  // slide 2 linked to slide 50, which is gone: link and relationship removed
  const s2 = (await readDeck(zip)).slides[0].part;
  assert.doesNotMatch(await zip.file(s2).async('string'), /hlinksldjump/);
  const pres = await zip.file('ppt/presentation.xml').async('string');
  assert.equal((pres.match(/<p14:sldId /g) || []).length, 3);
  assert.match(pres, /name="Teil A"/);
  assert.doesNotMatch(pres, /name="Teil B"/, 'empty section removed');
  assert.match(pres, /Kurzfassung/, 'custom show keeps slides 2 and 3');
  assert.equal((pres.match(/<p:sld r:id=/g) || []).length, 2);
  assert.match(await zip.file('docProps/app.xml').async('string'), /<Slides>3<\/Slides>/);
});

test('a kept jump link to a kept slide survives', async () => {
  const { zip } = await subset([2, 50]);
  const s2 = (await readDeck(zip)).slides[0].part;
  assert.match(await zip.file(s2).async('string'), /hlinksldjump/);
});

test('LibreOffice opens the subset and renders the right page count', { timeout: 120000 }, async () => {
  const { out } = await subset([1, 5, 40, 41, 42, 100]);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', tmp, out], { stdio: 'ignore' });
  const pdf = out.replace(/\.pptx$/, '.pdf');
  assert.ok(existsSync(pdf));
  const pages = (readFileSync(pdf).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.equal(pages, 6);
});

test('parseRange', () => {
  assert.deepEqual(parseRange('1-3, 7;9 5–4', 10).numbers, [1, 2, 3, 4, 5, 7, 9]);
  assert.match(parseRange('0-2', 10).error, /1 bis 10/);
  assert.match(parseRange('abc', 10).error, /abc/);
  assert.deepEqual(parseRange('', 10).numbers, []);
});

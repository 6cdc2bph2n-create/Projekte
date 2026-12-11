// End-to-end check in demo mode: node test/e2e.mjs [screenshot-dir]
// Builds test decks, serves dist/, then drives Chromium through admin and user flows.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // preinstalled globally or as devDependency
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const shots = process.argv[2] || mkdtempSync(join(tmpdir(), 'fp-shots-'));
mkdirSync(shots, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'fp-e2e-'));
const PORT = 8799;
const URL_ = `http://localhost:${PORT}/?demo=1`;

function deck(name, count, label) {
  const pptx = join(tmp, `${name}.pptx`);
  execFileSync('python3', [join(here, 'make_deck.py'), pptx, String(count), label]);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', tmp, pptx], { stdio: 'ignore' });
  return { pptx, pdf: pptx.replace(/\.pptx$/, '.pdf') };
}
const v1 = deck('v1', 100, 'v1');
const v2 = deck('v2', 98, 'v2');

const server = spawn('node', [join(here, '..', 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const step = (t) => console.log('·', t);

async function publish({ pptx, pdf }, note) {
  await page.goto('about:blank'); // full reload so a changed demo role applies
  await page.goto(URL_ + '#verwaltung');
  await page.setInputFiles('#file-pptx', pptx);
  await page.setInputFiles('#file-pdf', pdf);
  await page.waitForSelector('#check:not([hidden]) h2');
  await page.fill('#note', note);
  await page.click('#publish-btn');
  await page.waitForSelector('#notify-form:not([hidden])');
  await page.waitForFunction(() => /199 Empfänger/.test(document.getElementById('recipients-info').textContent));
}

try {
  step('empty portal as admin');
  await page.goto(URL_);
  await page.evaluate(() => localStorage.setItem('folienportal-demo-role', 'admin'));
  await page.goto(URL_);
  await page.waitForSelector('text=Noch keine Präsentation veröffentlicht');
  assert.ok(await page.isVisible('#tabs'));

  step('admin publishes version 1');
  await publish(v1, 'Erste Fassung');
  assert.match(await page.textContent('#check'), /99 Folien erscheinen/);
  assert.match(await page.textContent('#check'), /1 ausgeblendete/);
  await page.screenshot({ path: join(shots, '1-admin-veroeffentlicht.png'), fullPage: true });
  assert.match(await page.inputValue('#notify-subject'), /Neue Version 1/);
  await page.click('#notify-btn');
  await page.waitForSelector('#notify-log li:nth-child(2)');
  const log = await page.textContent('#notify-log');
  assert.match(log, /199 Empfänger/);
  assert.match(log, /Teams/);
  assert.match(await page.textContent('#history'), /Erste Fassung/);
  assert.match(await page.textContent('#publish-btn'), /Version 2/, 'button offers the next number');
  assert.ok(await page.isDisabled('#publish-btn'), 'form is reset after publishing');
  assert.match(await page.inputValue('#notify-body'), /\(99 Folien\)/);

  step('user sees version 1, no admin area');
  await page.evaluate(() => localStorage.setItem('folienportal-demo-role', 'user'));
  await page.goto(URL_);
  await page.waitForSelector('#grid .card');
  assert.equal(await page.isVisible('#tabs'), false);
  await page.goto('about:blank');
  await page.goto(URL_ + '#verwaltung');
  await page.waitForSelector('#grid .card');
  assert.equal(await page.isVisible('#view-verwaltung'), false, 'user cannot open admin view');
  assert.equal(await page.locator('#grid .card').count(), 99);
  assert.ok(await page.isVisible('#banner'));
  await page.waitForFunction(() => document.querySelectorAll('#grid canvas').length >= 8);
  await page.screenshot({ path: join(shots, '2-user-folienwand.png') });

  step('search');
  await page.fill('#search', 'Folie 42');
  assert.equal(await page.locator('#grid .card').count(), 1);
  await page.fill('#search', '');
  await page.dispatchEvent('#search', 'input');

  step('select by range and checkbox, then download selection');
  await page.fill('#range', '1-3, 7, 12, 40-41');
  await page.click('#range-form button');
  assert.match(await page.textContent('#range-help'), /7/);
  assert.equal(await page.textContent('#sel-count'), '6');
  await page.locator('.card[data-no="100"] .card__chk').check();
  assert.equal(await page.textContent('#sel-count'), '7');
  await page.waitForFunction(() => document.querySelector('.card[data-no="100"] canvas'));
  await page.screenshot({ path: join(shots, '3-user-auswahl.png') });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#sel-download')]);
  assert.match(dl.suggestedFilename(), /_v1_Auswahl_7-Folien\.pptx$/);
  const subset = join(tmp, dl.suggestedFilename());
  await dl.saveAs(subset);
  const titles = JSON.parse(execFileSync('python3', ['-c', 'import json,sys;from pptx import Presentation;print(json.dumps([s.shapes.title.text for s in Presentation(sys.argv[1]).slides]))', subset]).toString());
  assert.deepEqual(titles.map((t) => Number(t.match(/Folie (\d+)/)[1])), [1, 2, 3, 12, 40, 41, 100]);

  step('download original');
  const [orig] = await Promise.all([page.waitForEvent('download'), page.click('#download-original')]);
  assert.match(orig.suggestedFilename(), /_v1\.pptx$/);

  step('present selection with keyboard');
  await page.click('#sel-present');
  await page.waitForSelector('#presenter:not([hidden]) canvas');
  assert.equal(await page.textContent('[data-counter]'), '1 / 7');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('[data-counter]'), '3 / 7');
  await page.keyboard.press('End');
  assert.match(await page.textContent('[data-title]'), /Folie 100/);
  await page.keyboard.press('Escape');
  if (await page.isVisible('#presenter')) await page.keyboard.press('Escape');
  await page.waitForSelector('#presenter', { state: 'hidden' });

  step('present all, jump by number');
  await page.click('#present-all');
  await page.waitForSelector('#presenter:not([hidden]) canvas');
  await page.keyboard.type('50');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => /Folie 50/.test(document.querySelector('[data-title]').textContent));
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(shots, '4-praesentation.png') });
  const fits = await page.evaluate(() => {
    const r = document.querySelector('.presenter__slide').getBoundingClientRect();
    const hud = document.querySelector('.presenter__hud').getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= hud.top + 1;
  });
  assert.ok(fits, 'slide fits the screen above the controls');
  await page.keyboard.press('Escape');
  if (await page.isVisible('#presenter')) await page.keyboard.press('Escape');

  step('user dismisses banner; admin publishes version 2; banner returns');
  await page.click('#banner-close');
  await page.evaluate(() => localStorage.setItem('folienportal-demo-role', 'admin'));
  await publish(v2, 'Zwei Folien entfernt, Zahlen aktualisiert');
  await page.click('#notify-skip');
  await page.evaluate(() => localStorage.setItem('folienportal-demo-role', 'user'));
  await page.goto(URL_);
  await page.waitForSelector('#grid .card');
  assert.match(await page.textContent('#banner'), /Neu: Version 2/);
  assert.match(await page.textContent('#banner'), /Zwei Folien entfernt/);
  assert.equal(await page.locator('#grid .card').count(), 97);
  assert.match(await page.textContent('.card[data-no="1"]'), /\(v2\)/);
  await page.screenshot({ path: join(shots, '5-neue-version.png') });

  step('older version stays available');
  await page.click('#version-toggle');
  await page.click('[data-version="1"]');
  await page.waitForFunction(() => /\(älter\)/.test(document.getElementById('version-label').textContent));
  await page.waitForSelector('.card[data-no="100"]', { state: 'attached', timeout: 8000 }).catch(async (e) => {
    console.log('state:', await page.textContent('#state'), 'cards:', await page.locator('#grid .card').count(), errors);
    throw e;
  });

  step('narrow screen');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: join(shots, '6-schmal.png') });

  assert.deepEqual(errors.filter((e) => !/favicon|config\.js/.test(e)), []);
  console.log('\nAlle Schritte bestanden. Screenshots:', shots);
} finally {
  await browser.close();
  server.kill();
}

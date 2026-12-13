// Browser-Durchlauf auf file:// mit Playwright. Führt die heruntergeladenen Skripte gegen ein nachgebautes Graph aus.
// Aufruf: node build.mjs && node tests/browser.e2e.js   (PowerShell 7 als "pwsh" im PATH oder in $PWSH)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const HTML = 'file://' + path.join(__dirname, '..', 'Terminplaner2.html');
const DIR = path.join(require('os').tmpdir(), 'terminplaner2-e2e'); const PWSH = process.env.PWSH || 'pwsh';
const CSV = path.join(__dirname, 'teilnehmer.beispiel.csv');
const ok = (b, m) => { if (!b) throw new Error('FEHLER: ' + m); console.log('ok  ', m); };
const pwsh = (skript, extra = '') => execFileSync(PWSH, ['-NoProfile', '-Command', `. '${path.join(__dirname, 'fake-graph.ps1')}'; & '${skript}' -Ordner '${DIR}/out' -OhnePause ${extra}`], { encoding: 'utf8' });

(async () => {
  fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(path.join(DIR, 'out'), { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true, locale: 'de-DE', viewport: { width: 1360, height: 900 } });
  const page = await ctx.newPage();
  const jsFehler = []; page.on('pageerror', (e) => jsFehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') jsFehler.push(m.text()); });
  await page.goto(HTML);
  const meldung = async () => (await page.locator('#meldung').textContent()).trim();

  // 1 Konfiguration
  await page.fill('#DauerMinuten', '0');
  ok(/Dauer/.test(await page.locator('.feldfehler[data-feld="DauerMinuten"]').textContent()), 'Feldfehler bei Dauer 0');
  await page.fill('#DauerMinuten', '30');
  ok(await page.locator('#cfg-fehler').isHidden(), 'Konfiguration fehlerfrei');
  ok((await page.locator('#betreff-vorschau').textContent()).includes('Januar 2027'), 'Betreff-Vorschau mit Monat');
  await page.screenshot({ path: path.join(DIR, '1-konfiguration.png'), fullPage: true });

  // 2 Teilnehmer
  await page.click('#tab-teilnehmer');
  await page.setInputFiles('#tn-datei', CSV);
  const n = await page.locator('#tn-tabelle tbody tr').count();
  ok(n >= 4, `Teilnehmer geladen (${n})`);
  ok((await page.locator('#tn-tabelle').textContent()).includes('Schäfer'), 'Umlaute korrekt');

  // 3 Kalender: Skript herunterladen, mit nachgebautem Graph ausführen, Ergebnis ablegen
  await page.click('#tab-kalender');
  ok((await page.locator('#kal-auftrag').textContent()).includes(`${n} Teilnehmer`), 'Auftragstext');
  let [dl] = await Promise.all([page.waitForEvent('download'), page.click('#kal-skript-laden')]);
  const kalSkript = path.join(DIR, 'out', dl.suggestedFilename()); await dl.saveAs(kalSkript);
  const roh = fs.readFileSync(kalSkript);
  ok(roh[0] === 0xEF && roh[1] === 0xBB && roh[2] === 0xBF, 'Skript mit UTF-8-BOM');
  const txt = roh.toString('utf8');
  ok(txt.includes('\r\n') && !/[^\r]\n/.test(txt), 'CRLF-Zeilenenden');
  ok(!txt.includes('__DATEN__') && !txt.includes('#__GEMEINSAM__'), 'Platzhalter ersetzt');
  console.log(pwsh(kalSkript).split('\n').filter((z) => /Fertig|Fehler|Warn/.test(z)).join('\n'));
  const kalJson = fs.readdirSync(path.join(DIR, 'out')).find((f) => f.startsWith('terminplaner2-kalender-') && f.endsWith('.json'));
  ok(!!kalJson, 'Kalender-JSON erzeugt: ' + kalJson);
  await page.setInputFiles('#kal-datei', path.join(DIR, 'out', kalJson));
  ok((await page.locator('#kalenderstatus').textContent()).includes('ich@firma.de'), 'Kalender geladen, Organisator erkannt');
  const kw = await page.locator('#kal-warnungen').textContent();
  ok(/kein Frei\/Belegt/.test(kw), 'Warnung für externe Adresse ohne Frei/Belegt');
  await page.screenshot({ path: path.join(DIR, '3-kalender.png'), fullPage: true });

  // 4 Planen
  await page.click('#tab-vorschau');
  await page.click('#btn-planen');
  const zeilen = await page.evaluate(() => JSON.parse(localStorage.getItem('terminplaner2.v1')).zeilen);
  ok(zeilen.length === n * 12, `Zeilen geplant (${zeilen.length})`);
  const anna = zeilen.filter((z) => z.Email === 'anna.mueller@firma.de' && z.Status === 'GEPLANT');
  ok(anna.every((z) => !(z.Wochentag === 'Montag' && z.Start < '13:00')), 'Anna nie Montag vormittags');
  ok(zeilen.every((z) => !(z.Wochentag === 'Mittwoch' && z.Start >= '12:30' && z.Start < '14:15')), 'Eigener Termin Mittwoch 13–14 inkl. Puffer frei gehalten');
  ok(zeilen.every((z) => !['Samstag', 'Sonntag'].includes(z.Wochentag)), 'nie am Wochenende');
  // eine Zeile auf Samstag verschieben -> Konflikt
  const erste = page.locator('#vorschau-tabelle tbody tr:not(.gruppe)').first();
  await erste.locator('input[type=date]').fill('2027-01-16'); await erste.locator('input[type=date]').dispatchEvent('change');
  await page.click('#btn-pruefen');
  ok(/Konflikt/.test(await meldung()), 'Samstag erzeugt Konflikt: ' + await meldung());
  await page.screenshot({ path: path.join(DIR, '4-vorschau.png'), fullPage: false });
  // nur Januar senden: andere Monate abwählen
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('terminplaner2.v1')); s.zeilen.forEach((z) => { if (z.Periode !== '2027-01') z.Aktion = 'weglassen'; }); localStorage.setItem('terminplaner2.v1', JSON.stringify(s)); });
  await page.reload();
  ok((await page.locator('#tab-vorschau').getAttribute('aria-selected')) === 'true', 'Reiter nach Neuladen erhalten');
  const [csv] = await Promise.all([page.waitForEvent('download'), page.click('#btn-export')]);
  const csvPfad = path.join(DIR, 'out', 'vorschau.csv'); await csv.saveAs(csvPfad);
  ok(fs.readFileSync(csvPfad, 'utf8').startsWith('﻿"Aktion";"Status"'), 'CSV-Export im Vorschauformat');

  // 5 Senden: Skript herunterladen, ausführen, Ergebnis ablegen
  await page.click('#tab-senden');
  ok(/mit Konflikt/.test(await page.locator('#senden-zusammenfassung').textContent()), 'Zusammenfassung nennt Konflikt');
  ok(await page.locator('#btn-simulieren').isHidden(), 'Kein Simulieren bei echtem Kalender');
  [dl] = await Promise.all([page.waitForEvent('download'), page.click('#senden-skript-laden')]);
  const sendSkript = path.join(DIR, 'out', dl.suggestedFilename()); await dl.saveAs(sendSkript);
  const sendTxt = fs.readFileSync(sendSkript, 'utf8');
  ok(/\\u00e4/.test(sendTxt) && !/"Betreff":"[^"]*ä/.test(sendTxt), 'Umlaute in den Daten als \\u-Escape');
  const aus = pwsh(sendSkript, '-Ja');
  console.log(aus.split('\n').filter((z) => /gesendet\.|Konflikt\./.test(z)).join('\n'));
  const ergJson = fs.readdirSync(path.join(DIR, 'out')).find((f) => f.startsWith('terminplaner2-ergebnis-'));
  await page.setInputFiles('#erg-datei', path.join(DIR, 'out', ergJson));
  ok(/Ergebnis übernommen: \d+ gesendet/.test(await meldung()), await meldung());
  const nach = await page.evaluate(() => JSON.parse(localStorage.getItem('terminplaner2.v1')).zeilen);
  const gesendet = nach.filter((z) => z.Status === 'GESENDET');
  ok(gesendet.length === n - 1 && gesendet.every((z) => /^EV\d+$/.test(z.EventId)), `${gesendet.length} Zeilen GESENDET mit EventId`);
  await page.screenshot({ path: path.join(DIR, '5-senden.png'), fullPage: true });
  // erneutes Skript enthält gesendete Termine nicht mehr
  await page.click('#tab-vorschau'); await page.click('#tab-senden');
  ok(/Keine Termine|1 Einladung/.test(await page.locator('#senden-zusammenfassung').textContent()), 'Gesendete werden nicht erneut angeboten: ' + await page.locator('#senden-zusammenfassung').textContent());

  // Demo-Weg in frischem Kontext
  const p2 = await (await browser.newContext({ locale: 'de-DE' })).newPage();
  p2.on('pageerror', (e) => jsFehler.push(e.message));
  await p2.goto(HTML);
  await p2.click('#tab-teilnehmer'); await p2.click('#tn-beispiel');
  await p2.click('#tab-kalender'); await p2.click('#kal-demo');
  ok(await p2.locator('#demo-hinweis').isVisible(), 'Demo-Hinweis sichtbar');
  await p2.click('#tab-vorschau'); await p2.click('#btn-planen');
  await p2.click('#tab-senden');
  await p2.click('#btn-simulieren');
  await p2.waitForFunction(() => /Fertig/.test(document.getElementById('meldung').textContent), null, { timeout: 30000 });
  ok(/simuliert/.test(await p2.locator('#meldung').textContent()), 'Demo-Senden simuliert: ' + await p2.locator('#meldung').textContent());

  ok(jsFehler.length === 0, 'keine JS-Fehler ' + jsFehler.join(' | '));
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });

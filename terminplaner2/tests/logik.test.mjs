// Tests der Planungslogik: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const T2 = createRequire(import.meta.url)('../src/logik.js');

const JETZT = new Date(2026, 11, 1, 8, 0);
const basis = () => ({
  Modus: 'Einmalig', Einmalig: { Von: '2027-01-11', Bis: '2027-01-15' },
  DauerMinuten: 30, PufferMinuten: 0, MaxTermineProTag: 0, SlotRasterMinuten: 30,
  Wochentage: { Montag: { FruehesterStart: '09:00', SpaetesterStart: '10:00' }, Mittwoch: { FruehesterStart: '14:00', SpaetesterStart: '15:00' } },
  Bundesland: 'NW', Verteilung: 'FruehestMoeglich', Betreff: 'Gespräch {Monat} {Jahr} {Vorname}', Text: 'Hallo {Vorname}'
});
const K = (aend = {}) => { const r = T2.pruefeKonfiguration(Object.assign(basis(), aend)); assert.deepEqual(r.fehler, []); return r.k; };
const kal = (belegt = {}, ohne = []) => T2.leseKalender({ _meta: { organisator: 'ich@x.de', von: '2027-01-01', bis: '2028-01-01' }, OhneVerfuegbarkeit: ohne, 'ich@x.de': [], ...belegt });
const TN = [{ Name: 'Müller', Vorname: 'Anna', Email: 'anna@x.de' }, { Name: 'Öz', Vorname: 'Can', Email: 'can@x.de' }];

test('Ostern und Feiertage', () => {
  assert.equal(T2.tagKey(T2.ostersonntag(2027)), '2027-03-28');
  assert.equal(T2.tagKey(T2.ostersonntag(2024)), '2024-03-31');
  const nw = T2.feiertage(2027, 'NW').map((f) => T2.tagKey(f.datum));
  assert.ok(nw.includes('2027-05-27'), 'Fronleichnam NW');
  assert.ok(nw.includes('2027-11-01'));
  assert.ok(!T2.feiertage(2027, 'DE').some((f) => f.name === 'Fronleichnam'));
  assert.equal(T2.tagKey(T2.feiertage(2027, 'SN').find((f) => f.name.startsWith('Buß')).datum), '2027-11-17');
  assert.throws(() => T2.feiertage(2027, 'XX'));
});

test('Konfiguration: Fehler je Feld', () => {
  const { k, fehler } = T2.pruefeKonfiguration(Object.assign(basis(), {
    DauerMinuten: 0, Betreff: 'x {Foo}', Wochentage: { Samstag: { FruehesterStart: '09:00', SpaetesterStart: '10:00' }, Montag: { FruehesterStart: '11:00', SpaetesterStart: '10:00' } }
  }));
  assert.equal(k, null);
  const felder = fehler.map((f) => f.feld);
  assert.ok(felder.includes('DauerMinuten'));
  assert.ok(felder.includes('Betreff'));
  assert.ok(fehler.some((f) => /Wochenende/.test(f.meldung)));
  assert.ok(felder.includes('Wochentage.Montag'));
});

test('Monatliche Perioden ab heute', () => {
  const k = K({ Modus: 'Monatlich', Monatlich: { Jahr: 2026, StartMonat: 11, AnzahlMonate: 3 } });
  assert.deepEqual(T2.perioden(k, JETZT).map((p) => p.bez), ['2026-12', '2027-01']);
  const zr = T2.zeitraum(k, JETZT);
  assert.equal(T2.tagKey(zr.von), '2026-12-01');
  assert.equal(T2.tagKey(zr.bis), '2027-02-01');
});

test('Planen: frühester freier Slot, belegte Zeiten und Betreff', () => {
  const k = K();
  const z = T2.plane(k, kal({ 'ich@x.de': [{ Start: '2027-01-11T09:00:00', Ende: '2027-01-11T09:30:00' }] }), TN, JETZT);
  assert.equal(z.length, 2);
  assert.equal(z[0].Status, 'GEPLANT');
  assert.equal(z[0].Datum, '11.01.2027'); assert.equal(z[0].Start, '09:30'); assert.equal(z[0].Ende, '10:00');
  assert.equal(z[0].Betreff, 'Gespräch Januar 2027 Anna');
  assert.equal(z[1].Start, '10:00');
  assert.ok(z[0].Hinweis.includes('nicht verfügbar'), 'Teilnehmer nicht im Kalender -> Hinweis');
});

test('Planen: Puffer, Tageslimit, Teilnehmer belegt, kein Slot', () => {
  const k = K({ PufferMinuten: 30, MaxTermineProTag: 1 });
  const k1 = kal({ 'anna@x.de': [{ Start: '2027-01-11T08:00:00', Ende: '2027-01-11T12:00:00' }], 'can@x.de': [] });
  const z = T2.plane(k, k1, TN, JETZT);
  assert.equal(z[0].Datum, '13.01.2027'); // Montag von Anna belegt
  assert.equal(z[1].Datum, '11.01.2027');
  const z2 = T2.plane(K({ MaxTermineProTag: 1 }), kal({ 'anna@x.de': [], 'can@x.de': [] }), [...TN, { Name: 'C', Vorname: 'C', Email: 'c@x.de' }], JETZT);
  assert.equal(z2[2].Status, 'KEIN_SLOT');
  assert.match(z2[2].Hinweis, /Tageslimit/);
});

test('Planen: Gleichmäßig verteilt über Tage', () => {
  const z = T2.plane(K({ Verteilung: 'Gleichmaessig' }), kal({ 'anna@x.de': [], 'can@x.de': [] }), TN, JETZT);
  assert.notEqual(z[0].Datum, z[1].Datum);
});

test('Erneut prüfen: Konflikt, Wochenende, Rücksetzen auf GEPLANT', () => {
  const k = K();
  const kk = kal({ 'anna@x.de': [{ Start: '2027-01-13T14:00:00', Ende: '2027-01-13T15:00:00' }], 'can@x.de': [] });
  const zeilen = T2.plane(k, kk, TN, JETZT);
  zeilen[0].Datum = '13.01.2027'; zeilen[0].Start = '14:00';
  zeilen[1].Datum = '16.01.2027';
  let ok = T2.pruefeZeilen(k, kk, zeilen, JETZT);
  assert.equal(ok.length, 0);
  assert.match(zeilen[0].Status, /^KONFLIKT: .*Teilnehmer belegt/);
  assert.match(zeilen[1].Status, /^KONFLIKT: Wochenende/);
  ok = T2.pruefeZeilen(k, kk, zeilen, JETZT, true);
  assert.equal(ok.length, 1, 'erzwingen hilft nicht gegen Wochenende');
  zeilen[0].Start = '15:00';
  ok = T2.pruefeZeilen(k, kk, zeilen, JETZT);
  assert.equal(zeilen[0].Status, 'GEPLANT');
});

test('CSV: Kodierung, Trennzeichen, Spaltennamen, Warnungen', () => {
  const cp1252 = Uint8Array.from([...'Nachname,Vorname,E-Mail\r\nM'].map((c) => c.charCodeAt(0)).concat([0xFC], [...'ller,J'].map((c) => c.charCodeAt(0)), [0xFC], [...'rgen,j@x.de\r\nx,y,kaputt\r\nA,B,J@X.de\r\nIch,Selbst,ich@x.de\r\n'].map((c) => c.charCodeAt(0))));
  const r = T2.leseTeilnehmer(cp1252, 'ich@x.de');
  assert.deepEqual(r.teilnehmer, [{ Name: 'Müller', Vorname: 'Jürgen', Email: 'j@x.de' }]);
  assert.equal(r.warnungen.length, 3);
  const utf8 = new TextEncoder().encode('﻿Name;Vorname;Email\n"Weiß; Dr.";"Lena ""L""";l@x.de\n');
  assert.deepEqual(T2.leseTeilnehmer(utf8).teilnehmer, [{ Name: 'Weiß; Dr.', Vorname: 'Lena "L"', Email: 'l@x.de' }]);
  assert.throws(() => T2.leseTeilnehmer(new TextEncoder().encode('A;B\n1;2\n')), /Spalte/);
});

test('Vorschau-CSV hin und zurück', () => {
  const zeilen = T2.plane(K(), kal(), TN, JETZT);
  const csv = T2.vorschauCsv(zeilen);
  assert.ok(csv.startsWith('﻿"Aktion";"Status"'));
  const zurueck = T2.leseVorschau(new TextEncoder().encode(csv));
  assert.deepEqual(zurueck.map((z) => [z.Email, z.Datum, z.Start, z.Betreff]), zeilen.map((z) => [z.Email, z.Datum, z.Start, z.Betreff]));
});

test('Aufträge für die Skripte', () => {
  const k = K();
  const a = T2.kalenderAuftrag(k, TN, JETZT);
  assert.deepEqual([a.Von, a.Bis, a.Emails.length], ['20270111', '20270116', 2]);
  const zeilen = T2.plane(k, kal(), TN, JETZT).map((z) => Object.assign(z, { Id: z.Email }));
  const s = T2.sendeAuftrag(k, zeilen, 'L1');
  assert.equal(s.Termine[0].Start, '202701110900');
  assert.equal(s.Termine[0].Text, 'Hallo Anna');
  assert.equal(s.Termine[0].Dauer, 30);
});

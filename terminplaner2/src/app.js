/* Terminplaner2 – Oberfläche. Läuft komplett im Browser; Microsoft 365 wird über erzeugte PowerShell-Skripte angesprochen. */
'use strict';

const SPEICHER = 'terminplaner2.v1';
const SPEICHER_KALENDER = 'terminplaner2.kalender.v1';
const { MONATE, TAGE, WERKTAGE, VARIABLEN } = T2;
const LAENDER = [
  ['DE', 'Nur bundesweite Feiertage'], ['BW', 'Baden-Württemberg'], ['BY', 'Bayern'], ['BE', 'Berlin'], ['BB', 'Brandenburg'],
  ['HB', 'Bremen'], ['HH', 'Hamburg'], ['HE', 'Hessen'], ['MV', 'Mecklenburg-Vorpommern'], ['NI', 'Niedersachsen'],
  ['NW', 'Nordrhein-Westfalen'], ['RP', 'Rheinland-Pfalz'], ['SL', 'Saarland'], ['SN', 'Sachsen'], ['ST', 'Sachsen-Anhalt'],
  ['SH', 'Schleswig-Holstein'], ['TH', 'Thüringen']
];

const $ = (id) => document.getElementById(id);
const jetzt = () => new Date();

let zustand = ladeZustand();
let kalenderRoh = ladeKalender();      // Inhalt der Kalender-JSON
let kalender = null;                   // gelesene Form (T2.leseKalender)
let simulationLaeuft = false;
let stoppAngefordert = false;

// ---------- Zustand ----------
function standardKonfiguration() {
  const heute = new Date();
  const naechsterMonat = new Date(heute.getFullYear(), heute.getMonth() + 1, 1);
  const montag = new Date(heute);
  montag.setDate(heute.getDate() + ((8 - heute.getDay()) % 7 || 7));
  const bis = new Date(montag); bis.setDate(montag.getDate() + 11);
  return {
    Modus: 'Monatlich',
    Einmalig: { Von: T2.tagKey(montag), Bis: T2.tagKey(bis) },
    Monatlich: { Jahr: naechsterMonat.getFullYear(), StartMonat: naechsterMonat.getMonth() + 1, AnzahlMonate: 12 },
    DauerMinuten: 30, PufferMinuten: 15, MaxTermineProTag: 4, SlotRasterMinuten: 15,
    Wochentage: {
      Montag: { FruehesterStart: '09:00', SpaetesterStart: '15:00' },
      Mittwoch: { FruehesterStart: '13:00', SpaetesterStart: '16:00' },
      Donnerstag: { FruehesterStart: '09:00', SpaetesterStart: '15:00' }
    },
    Bundesland: 'NW', ZusaetzlicheSperrtage: [],
    Verteilung: 'Gleichmaessig', VorlaeufigGiltAlsBelegt: true, Zeitzone: 'W. Europe Standard Time',
    Betreff: 'Monatsgespräch {Monat} {Jahr} – {Vorname} {Name}',
    Text: 'Hallo {Vorname},\n\nhier ist unser Monatsgespräch für {Monat} {Jahr} am {Wochentag}, {Datum} um {Uhrzeit} Uhr.\nPasst der Termin nicht, schlag gern eine andere Zeit vor.\n\nViele Grüße',
    TeamsBesprechung: true, Kategorie: 'Terminplaner', ErinnerungMinuten: 15, ClientId: null, TenantId: null
  };
}
function leererZustand() {
  return { konfiguration: standardKonfiguration(), teilnehmer: [], warnungen: [], zeilen: [], hinweise: [], tab: 'konfiguration', laufId: '' };
}
function ladeZustand() {
  try {
    const z = JSON.parse(localStorage.getItem(SPEICHER));
    if (z && z.konfiguration) return Object.assign(leererZustand(), z);
  } catch (e) { /* neu anfangen */ }
  return leererZustand();
}
function speichere() {
  try { localStorage.setItem(SPEICHER, JSON.stringify(zustand)); } catch (e) { /* Speicher voll oder gesperrt */ }
}
function ladeKalender() {
  try { return JSON.parse(localStorage.getItem(SPEICHER_KALENDER)); } catch (e) { return null; }
}
function speichereKalender() {
  try {
    if (kalenderRoh) localStorage.setItem(SPEICHER_KALENDER, JSON.stringify(kalenderRoh));
    else localStorage.removeItem(SPEICHER_KALENDER);
    return true;
  } catch (e) { return false; }
}

// ---------- Hilfen ----------
function deZuIso(s) { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s || ''); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; }
function isoZuDe(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${m[3]}.${m[2]}.${m[1]}` : ''; }
function el(tag, attrs = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kind of kinder.flat()) if (kind !== null && kind !== undefined) e.append(kind);
  return e;
}
function herunterladen(name, inhalt, typ) {
  const blob = new Blob([inhalt], { type: typ });
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function kopieren(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* Fallback */ }
  const ta = el('textarea', { style: 'position:fixed;left:-9999px;top:0' });
  ta.value = text; document.body.append(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}
let meldungTimer;
function melde(text, fehler = false) {
  const m = $('meldung');
  m.textContent = text; m.classList.toggle('fehler', fehler); m.hidden = false;
  clearTimeout(meldungTimer); meldungTimer = setTimeout(() => { m.hidden = true; }, fehler ? 8000 : 4000);
}
function statusKlasse(s) {
  const k = (s || '').split(':')[0].trim().toLowerCase();
  return 'status status-' + (['geplant', 'gesendet', 'konflikt', 'fehler', 'kein_slot'].includes(k) ? k : 'geplant');
}
function statusText(s) {
  const k = (s || '').split(':')[0].trim();
  return { GEPLANT: 'Geplant', GESENDET: 'Gesendet', KONFLIKT: 'Konflikt', FEHLER: 'Fehler', KEIN_SLOT: 'Kein Termin' }[k] || k || 'Neu';
}
function statusDetail(s) { const i = (s || '').indexOf(':'); return i > 0 ? s.slice(i + 1).trim() : ''; }
function stempel() { const d = new Date(); return `${T2.tagKey(d).replace(/-/g, '')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}`; }
function leseJsonDatei(text) { return JSON.parse(String(text).replace(/^﻿/, '')); }
function ablage(id, eingabe, verarbeite) {
  const a = $(id);
  ['dragenter', 'dragover'].forEach((t) => a.addEventListener(t, (e) => { e.preventDefault(); a.classList.add('ziehen'); }));
  ['dragleave', 'drop'].forEach((t) => a.addEventListener(t, () => a.classList.remove('ziehen')));
  a.addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) verarbeite(f); });
  a.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $(eingabe).click(); } });
  $(eingabe).addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) verarbeite(f); });
}

// ---------- Reiter ----------
const REITER = ['konfiguration', 'teilnehmer', 'kalender', 'vorschau', 'senden'];
function zeigeReiter(name) {
  zustand.tab = name; speichere();
  for (const r of REITER) {
    $('tab-' + r).setAttribute('aria-selected', String(r === name));
    $('tab-' + r).tabIndex = r === name ? 0 : -1;
    $('schritt-' + r).hidden = r !== name;
  }
  if (name === 'kalender') zeichneKalender();
  if (name === 'senden') zeichneSendenZusammenfassung();
}
function initReiter() {
  REITER.forEach((r, i) => {
    const tab = $('tab-' + r);
    tab.addEventListener('click', () => zeigeReiter(r));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = REITER[(i + (e.key === 'ArrowRight' ? 1 : REITER.length - 1)) % REITER.length];
      zeigeReiter(n); $('tab-' + n).focus();
    });
  });
  document.querySelectorAll('[data-weiter]').forEach((b) => b.addEventListener('click', () => {
    zeigeReiter(b.dataset.weiter); window.scrollTo({ top: 0 });
  }));
  zeigeReiter(REITER.includes(zustand.tab) ? zustand.tab : 'konfiguration');
}

// ---------- Konfiguration ----------
function initKonfiguration() {
  const monat = $('Monatlich.StartMonat');
  MONATE.forEach((m, i) => monat.append(el('option', { value: String(i + 1) }, m)));
  const land = $('Bundesland');
  LAENDER.forEach(([k, n]) => land.append(el('option', { value: k }, `${n} (${k})`)));
  const body = $('wochentage-body');
  for (const tag of WERKTAGE) {
    body.append(el('tr', { 'data-tag': tag },
      el('td', {}, el('label', {}, el('input', { type: 'checkbox', class: 'wt-aktiv', 'aria-label': `${tag} aktiv` }), ' ', tag)),
      el('td', {}, el('input', { type: 'time', class: 'wt-frueh', step: '300', 'aria-label': `${tag} frühester Start` })),
      el('td', {}, el('input', { type: 'time', class: 'wt-spaet', step: '300', 'aria-label': `${tag} spätester Start` }))
    ));
  }
  const chips = $('variablen-chips');
  let letztesFeld = $('Betreff');
  ['Betreff', 'Text'].forEach((id) => $(id).addEventListener('focus', () => { letztesFeld = $(id); }));
  for (const v of VARIABLEN) {
    chips.append(el('button', { type: 'button', class: 'var-chip', onclick: () => {
      const f = letztesFeld; const ein = `{${v}}`;
      const a = f.selectionStart ?? f.value.length; const b = f.selectionEnd ?? f.value.length;
      f.value = f.value.slice(0, a) + ein + f.value.slice(b);
      f.focus(); f.setSelectionRange(a + ein.length, a + ein.length);
      formularGeaendert();
    } }, `{${v}}`));
  }
  $('cfg-form').addEventListener('input', formularGeaendert);
  $('cfg-form').addEventListener('change', formularGeaendert);
  $('sperrtag-add').addEventListener('click', () => {
    const v = $('sperrtag-neu').value; if (!v) return;
    const liste = zustand.konfiguration.ZusaetzlicheSperrtage || [];
    if (!liste.includes(v)) liste.push(v);
    liste.sort(); zustand.konfiguration.ZusaetzlicheSperrtage = liste; $('sperrtag-neu').value = '';
    zeichneSperrtage(); speichere(); pruefeKonfiguration();
  });
  $('cfg-speichern').addEventListener('click', () => herunterladen('config.json', JSON.stringify(zustand.konfiguration, null, 2), 'application/json'));
  $('cfg-laden').addEventListener('change', async (e) => {
    const datei = e.target.files[0]; e.target.value = ''; if (!datei) return;
    try {
      const k = leseJsonDatei(await datei.text());
      zustand.konfiguration = Object.assign(standardKonfiguration(), k);
      fuelleFormular(); speichere(); pruefeKonfiguration(); melde(`Konfiguration „${datei.name}“ geladen.`);
    } catch (err) { melde('Die Datei ist keine gültige JSON-Konfiguration.', true); }
  });
  $('cfg-standard').addEventListener('click', () => {
    if (!confirm('Alle Einstellungen auf Standardwerte zurücksetzen?')) return;
    zustand.konfiguration = standardKonfiguration(); fuelleFormular(); speichere(); pruefeKonfiguration();
  });
  fuelleFormular();
}

function fuelleFormular() {
  const k = zustand.konfiguration;
  document.querySelectorAll('input[name="Modus"]').forEach((r) => { r.checked = r.value === k.Modus; });
  document.querySelectorAll('input[name="Verteilung"]').forEach((r) => { r.checked = r.value === k.Verteilung; });
  $('Monatlich.Jahr').value = k.Monatlich?.Jahr ?? '';
  $('Monatlich.StartMonat').value = String(k.Monatlich?.StartMonat ?? 1);
  $('Monatlich.AnzahlMonate').value = k.Monatlich?.AnzahlMonate ?? 12;
  $('Einmalig.Von').value = k.Einmalig?.Von ?? '';
  $('Einmalig.Bis').value = k.Einmalig?.Bis ?? '';
  for (const id of ['DauerMinuten', 'PufferMinuten', 'MaxTermineProTag', 'Bundesland', 'Betreff', 'Text', 'Kategorie', 'ErinnerungMinuten', 'Zeitzone']) {
    $(id).value = k[id] ?? '';
  }
  $('SlotRasterMinuten').value = String(k.SlotRasterMinuten ?? 15);
  $('ClientId').value = k.ClientId || ''; $('TenantId').value = k.TenantId || '';
  $('TeamsBesprechung').checked = !!k.TeamsBesprechung;
  $('VorlaeufigGiltAlsBelegt').checked = k.VorlaeufigGiltAlsBelegt !== false;
  const wt = k.Wochentage || {};
  document.querySelectorAll('#wochentage-body tr').forEach((tr) => {
    const w = wt[tr.dataset.tag];
    tr.querySelector('.wt-aktiv').checked = !!w;
    tr.querySelector('.wt-frueh').value = w?.FruehesterStart || '09:00';
    tr.querySelector('.wt-spaet').value = w?.SpaetesterStart || '15:00';
    tr.classList.toggle('inaktiv', !w);
  });
  zeichneSperrtage(); zeigeModusFelder(); zeichneTextVorschau();
}

function leseFormular() {
  const k = zustand.konfiguration;
  const zahl = (id) => { const v = $(id).value; return v === '' ? 0 : Number(v); };
  k.Modus = document.querySelector('input[name="Modus"]:checked')?.value || 'Monatlich';
  k.Verteilung = document.querySelector('input[name="Verteilung"]:checked')?.value || 'Gleichmaessig';
  k.Monatlich = { Jahr: zahl('Monatlich.Jahr'), StartMonat: Number($('Monatlich.StartMonat').value), AnzahlMonate: zahl('Monatlich.AnzahlMonate') };
  k.Einmalig = { Von: $('Einmalig.Von').value, Bis: $('Einmalig.Bis').value };
  k.DauerMinuten = zahl('DauerMinuten'); k.PufferMinuten = zahl('PufferMinuten');
  k.MaxTermineProTag = zahl('MaxTermineProTag'); k.SlotRasterMinuten = Number($('SlotRasterMinuten').value);
  k.Bundesland = $('Bundesland').value; k.Betreff = $('Betreff').value; k.Text = $('Text').value;
  k.Kategorie = $('Kategorie').value; k.ErinnerungMinuten = zahl('ErinnerungMinuten'); k.Zeitzone = $('Zeitzone').value || 'W. Europe Standard Time';
  k.ClientId = $('ClientId').value.trim() || null; k.TenantId = $('TenantId').value.trim() || null;
  k.TeamsBesprechung = $('TeamsBesprechung').checked; k.VorlaeufigGiltAlsBelegt = $('VorlaeufigGiltAlsBelegt').checked;
  const wt = {};
  document.querySelectorAll('#wochentage-body tr').forEach((tr) => {
    const aktiv = tr.querySelector('.wt-aktiv').checked;
    tr.classList.toggle('inaktiv', !aktiv);
    if (aktiv) wt[tr.dataset.tag] = { FruehesterStart: tr.querySelector('.wt-frueh').value, SpaetesterStart: tr.querySelector('.wt-spaet').value };
  });
  k.Wochentage = wt;
}

function formularGeaendert() {
  leseFormular(); speichere(); zeigeModusFelder(); zeichneTextVorschau(); pruefeKonfiguration();
}
function zeigeModusFelder() {
  const m = zustand.konfiguration.Modus;
  document.querySelectorAll('.nur-monatlich').forEach((e) => { e.hidden = m !== 'Monatlich'; });
  document.querySelectorAll('.nur-einmalig').forEach((e) => { e.hidden = m !== 'Einmalig'; });
}
function zeichneSperrtage() {
  const ul = $('sperrtage-liste'); ul.replaceChildren();
  for (const d of zustand.konfiguration.ZusaetzlicheSperrtage || []) {
    ul.append(el('li', {}, isoZuDe(d), el('button', { type: 'button', 'aria-label': `Sperrtag ${isoZuDe(d)} entfernen`, onclick: () => {
      zustand.konfiguration.ZusaetzlicheSperrtage = zustand.konfiguration.ZusaetzlicheSperrtage.filter((x) => x !== d);
      zeichneSperrtage(); speichere(); pruefeKonfiguration();
    } }, '×')));
  }
}
function zeichneTextVorschau() {
  const k = zustand.konfiguration;
  const tn = zustand.teilnehmer[0] || { Vorname: 'Anna', Name: 'Müller', Email: 'anna.mueller@firma.de' };
  const w = T2.vorlagenWerte(tn, beispielTermin(k));
  $('betreff-vorschau').textContent = T2.vorlage(k.Betreff, w);
  $('text-vorschau').textContent = T2.vorlage(k.Text, w);
}
function beispielTermin(k) {
  // erster erlaubter Wochentag im geplanten Zeitraum, zur frühesten Startzeit
  let d = (k.Modus === 'Einmalig' ? T2.parseDatum(k.Einmalig?.Von) : null)
    || (k.Monatlich?.Jahr ? new Date(k.Monatlich.Jahr, (k.Monatlich.StartMonat || 1) - 1, 1) : new Date());
  d = new Date(d);
  const wt = k.Wochentage || {};
  for (let i = 0; i < 14; i++) {
    const w = wt[TAGE[d.getDay()]];
    if (w) { const m = T2.parseUhr(w.FruehesterStart) ?? 600; d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d; }
    d.setDate(d.getDate() + 1);
  }
  d.setHours(10, 0, 0, 0); return d;
}

/** Prüft die Konfiguration, markiert Felder. Liefert die normalisierte Konfiguration oder null. */
function pruefeKonfiguration() {
  const { k, fehler } = T2.pruefeKonfiguration(zustand.konfiguration);
  document.querySelectorAll('.feldfehler').forEach((p) => { p.textContent = ''; });
  document.querySelectorAll('#cfg-form [aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
  const ohneFeld = [];
  for (const f of fehler) {
    const feld = f.feld || '';
    const ziel = document.querySelector(`.feldfehler[data-feld="${CSS.escape(feld)}"]`)
      || document.querySelector(`.feldfehler[data-feld="${CSS.escape(feld.split('.')[0])}"]`);
    if (ziel) {
      ziel.textContent = ziel.textContent ? ziel.textContent + ' ' + f.meldung : f.meldung;
      const eingabe = $(feld) || $(feld.split('.')[0]);
      if (eingabe && 'value' in eingabe) eingabe.setAttribute('aria-invalid', 'true');
    } else ohneFeld.push(f.meldung);
  }
  const box = $('cfg-fehler');
  box.hidden = fehler.length === 0;
  box.replaceChildren(el('strong', {}, `Die Konfiguration hat ${fehler.length} Fehler.`),
    ohneFeld.length ? el('ul', {}, ohneFeld.map((m) => el('li', {}, m))) : null);
  return k;
}

// ---------- Teilnehmer ----------
const BEISPIEL_CSV = 'Name;Vorname;Email\r\nMüller;Anna;anna.mueller@beispiel.de\r\nÖzdemir;Can;can.oezdemir@beispiel.de\r\nSchäfer;Jürgen;juergen.schaefer@beispiel.de\r\nWeiß;Lena;lena.weiss@beispiel.de\r\nKowalski;Piotr;piotr.kowalski@beispiel.de\r\n';
function initTeilnehmer() {
  ablage('ablage', 'tn-datei', async (f) => ladeTeilnehmer(new Uint8Array(await f.arrayBuffer()), f.name));
  $('tn-beispiel').addEventListener('click', () => ladeTeilnehmer(new TextEncoder().encode(BEISPIEL_CSV), 'Beispielliste'));
  $('tn-vorlage').addEventListener('click', () => herunterladen('teilnehmer.csv', '﻿Name;Vorname;Email\r\n', 'text/csv;charset=utf-8'));
  zeichneTeilnehmer();
}
function ladeTeilnehmer(bytes, name) {
  try {
    const erg = T2.leseTeilnehmer(bytes, kalender?.organisator);
    zustand.teilnehmer = erg.teilnehmer; zustand.warnungen = erg.warnungen;
    speichere(); zeichneTeilnehmer(); zeichneTextVorschau(); zeichneKalender();
    melde(`${zustand.teilnehmer.length} Teilnehmer aus „${name}“ geladen.`);
  } catch (e) { melde(e.message, true); }
}
function zeichneTeilnehmer() {
  const tb = $('tn-tabelle').querySelector('tbody'); tb.replaceChildren();
  for (const t of zustand.teilnehmer) tb.append(el('tr', {}, el('td', {}, t.Name), el('td', {}, t.Vorname), el('td', { class: 'mono' }, t.Email)));
  $('tn-warnungen').replaceChildren(...zustand.warnungen.map((w) => el('li', {}, w)));
  $('tn-leer').hidden = zustand.teilnehmer.length > 0;
  $('zaehler-teilnehmer').textContent = zustand.teilnehmer.length ? `(${zustand.teilnehmer.length})` : '';
}

// ---------- Kalender ----------
function initKalender() {
  ablage('kal-ablage', 'kal-datei', async (f) => {
    try { setzeKalender(leseJsonDatei(await f.text()), f.name); } catch (e) { melde(`„${f.name}“ ist keine Kalender-Datei von Terminplaner2: ${e.message}`, true); }
  });
  $('kal-skript-laden').addEventListener('click', () => kalenderSkript(false));
  $('kal-skript-kopieren').addEventListener('click', () => kalenderSkript(true));
  $('kal-demo').addEventListener('click', () => {
    const k = voraussetzungen(true, false); if (!k) return;
    setzeKalender(demoKalender(k), 'Demo');
  });
  if (kalenderRoh) { try { kalender = T2.leseKalender(kalenderRoh); } catch (e) { kalenderRoh = null; } }
  zeichneKalender();
}
function setzeKalender(roh, quelle) {
  const k = T2.leseKalender(roh);
  if (!k.organisator) throw new Error('Angabe zum Organisator fehlt.');
  kalenderRoh = roh; kalender = k;
  const dauerhaft = speichereKalender();
  // eigene Adresse aus der Teilnehmerliste entfernen
  const vorher = zustand.teilnehmer.length;
  zustand.teilnehmer = zustand.teilnehmer.filter((t) => t.Email.toLowerCase() !== k.organisator);
  if (zustand.teilnehmer.length < vorher) zustand.warnungen.push(`'${k.organisator}' ist deine eigene Adresse und wurde aus der Liste entfernt.`);
  speichere(); zeichneTeilnehmer(); zeichneKalender();
  melde(`Kalender geladen (${quelle}).` + (dauerhaft ? '' : ' Hinweis: zu groß zum Speichern im Browser, nach dem Neuladen erneut ablegen.'));
}
function abdeckung() {
  // Warnungen: deckt der Kalender Zeitraum und Teilnehmer ab?
  const w = [];
  if (!kalender) return w;
  const { k } = T2.pruefeKonfiguration(zustand.konfiguration);
  if (k) {
    const zr = T2.zeitraum(k, jetzt());
    if (zr && kalender.von && kalender.bis && (zr.von < kalender.von || zr.bis > T2.plusTage(kalender.bis, 0))) {
      w.push(`Der Kalender deckt ${T2.datumDe(kalender.von)}–${T2.datumDe(T2.plusTage(kalender.bis, -1))} ab, geplant wird ${T2.datumDe(zr.von)}–${T2.datumDe(T2.plusTage(zr.bis, -1))}. Außerhalb gelten alle als frei. Skript neu erzeugen und ausführen.`);
    }
  }
  const fehlen = zustand.teilnehmer.filter((t) => !(t.Email.toLowerCase() in kalender.belegt) && !kalender.ohne.includes(t.Email.toLowerCase()));
  if (fehlen.length) w.push(`${fehlen.length} Teilnehmer ${fehlen.length === 1 ? 'fehlt' : 'fehlen'} im Kalender (${fehlen.slice(0, 3).map((t) => t.Email).join(', ')}${fehlen.length > 3 ? ' …' : ''}). Für sie wird nur dein Kalender geprüft. Skript neu erzeugen und ausführen.`);
  if (kalender.ohne.length) w.push(`Für ${kalender.ohne.length} Adresse${kalender.ohne.length === 1 ? '' : 'n'} lieferte Microsoft 365 kein Frei/Belegt (${kalender.ohne.slice(0, 3).join(', ')}${kalender.ohne.length > 3 ? ' …' : ''}). Für sie wird nur dein Kalender geprüft.`);
  if (kalender.erstellt) {
    const alter = (jetzt() - new Date(kalender.erstellt)) / 3600000;
    if (alter > 24) w.push(`Die Kalenderdaten sind ${Math.round(alter / 24)} Tage alt. Für eine aktuelle Planung das Skript erneut ausführen.`);
  }
  return w;
}
function zeichneKalender() {
  const chip = $('kalenderstatus');
  $('demo-hinweis').hidden = !kalender?.demo;
  const k = T2.pruefeKonfiguration(zustand.konfiguration).k;
  let auftrag = 'Erst Konfiguration ohne Fehler und Teilnehmer festlegen.';
  if (k && zustand.teilnehmer.length) {
    const zr = T2.zeitraum(k, jetzt());
    auftrag = zr ? `Liest Frei/Belegt für dich und ${zustand.teilnehmer.length} Teilnehmer, ${T2.datumDe(zr.von)} bis ${T2.datumDe(T2.plusTage(zr.bis, -1))}.` : 'Alle Zeiträume liegen in der Vergangenheit.';
  }
  $('kal-auftrag').textContent = auftrag;
  if (!kalender) {
    chip.textContent = 'Kein Kalender geladen'; chip.className = 'chip';
    $('kal-stand').hidden = true; $('kal-warnungen').replaceChildren();
    return;
  }
  const w = abdeckung();
  chip.textContent = `${kalender.demo ? 'Demo-Kalender' : 'Kalender'}: ${kalender.organisator}`;
  chip.className = 'chip ' + (w.length ? 'warn' : 'angemeldet');
  const stand = $('kal-stand'); stand.hidden = false;
  const zeile = (a, b) => [el('dt', {}, a), el('dd', {}, b)];
  stand.replaceChildren(
    ...zeile('Organisator', `${kalender.name ? kalender.name + ' ' : ''}<${kalender.organisator}>`),
    ...zeile('Zeitraum', kalender.von && kalender.bis ? `${T2.datumDe(kalender.von)} – ${T2.datumDe(T2.plusTage(kalender.bis, -1))}` : 'unbekannt'),
    ...zeile('Postfächer', String(Object.keys(kalender.belegt).length)),
    ...zeile('Stand', kalender.erstellt ? kalender.erstellt.replace('T', ' ').slice(0, 16) : 'unbekannt')
  );
  $('kal-warnungen').replaceChildren(...w.map((x) => el('li', {}, x)));
}
function psSkript(id, daten) {
  // Nicht-ASCII als \uXXXX, damit die Daten unabhängig von der Kodierung ankommen
  const json = JSON.stringify(daten).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  return $(id).textContent.replace(/^\s+/, '').replace('__DATEN__', () => json).replace(/\r?\n/g, '\r\n');
}
async function liefereSkript(name, text, kopie) {
  if (kopie) {
    if (await kopieren(text)) melde('Skript kopiert. PowerShell öffnen, mit Rechtsklick einfügen und Enter drücken.');
    else melde('Kopieren nicht möglich. Bitte „Skript herunterladen“ verwenden.', true);
  } else {
    herunterladen(name, '﻿' + text, 'text/plain;charset=utf-8');
    melde(`„${name}“ gespeichert. Im Download-Ordner per Rechtsklick „Mit PowerShell ausführen“.`);
  }
}
function kalenderSkript(kopie) {
  const k = voraussetzungen(true, false); if (!k) return;
  let daten;
  try { daten = T2.kalenderAuftrag(k, zustand.teilnehmer, jetzt()); } catch (e) { melde(e.message, true); return; }
  liefereSkript('terminplaner2-kalender-lesen.ps1', psSkript('ps-kalender', daten), kopie);
}
function demoKalender(k) {
  // erfundene Belegungen, reproduzierbar je Adresse
  const zr = T2.zeitraum(k, jetzt());
  if (!zr) throw new Error('Alle Zeiträume liegen in der Vergangenheit.');
  const org = 'du@beispiel.de';
  const roh = { _meta: { organisator: org, name: 'Demo-Organisator', von: T2.tagKey(zr.von), bis: T2.tagKey(zr.bis), erstellt: new Date().toISOString().slice(0, 19), demo: true }, OhneVerfuegbarkeit: [] };
  const fmt = (d) => `${T2.tagKey(d)}T${T2.uhr(d)}:00`;
  for (const email of [org, ...zustand.teilnehmer.map((t) => t.Email.toLowerCase())]) {
    let s = [...email].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const zufall = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const liste = [];
    for (let d = zr.von; d < zr.bis; d = T2.plusTage(d, 1)) {
      if (d.getDay() === 0 || d.getDay() === 6) continue;
      const n = Math.floor(zufall() * (email === org ? 5 : 3));
      for (let i = 0; i < n; i++) {
        const start = T2.mitUhr(d, 8 * 60 + Math.floor(zufall() * 18) * 30);
        liste.push({ Start: fmt(start), Ende: fmt(T2.plusMin(start, 30 * (1 + Math.floor(zufall() * 3)))) });
      }
    }
    roh[email] = liste;
  }
  return roh;
}

// ---------- Planen & Vorschau ----------
function initVorschau() {
  $('btn-planen').addEventListener('click', planen);
  $('btn-pruefen').addEventListener('click', () => pruefeZeilen(false, true));
  $('btn-export').addEventListener('click', exportiereCsv);
  $('vorschau-import').addEventListener('change', importiereCsv);
  $('nur-probleme').addEventListener('change', zeichneVorschau);
  $('alle-senden').addEventListener('change', (e) => {
    for (const z of sichtbareZeilen()) if (!z.EventId && z.Datum) z.Aktion = e.target.checked ? 'senden' : 'weglassen';
    speichere(); zeichneVorschau();
  });
  zeichneVorschau();
}
/** Prüft, was für den nächsten Schritt nötig ist. Liefert die normalisierte Konfiguration oder null. */
function voraussetzungen(mitTeilnehmern, mitKalender) {
  const k = pruefeKonfiguration();
  if (!k) { zeigeReiter('konfiguration'); melde('Die Konfiguration hat Fehler.', true); return null; }
  if (mitTeilnehmern && !zustand.teilnehmer.length) { zeigeReiter('teilnehmer'); melde('Bitte zuerst eine Teilnehmerliste laden.', true); return null; }
  if (mitKalender && !kalender) { zeigeReiter('kalender'); melde('Bitte zuerst Kalenderdaten laden (Schritt 3).', true); return null; }
  return k;
}
function planen() {
  if (zustand.zeilen.some((z) => z.EventId) && !confirm('Die aktuelle Vorschau enthält bereits gesendete Termine. Trotzdem neu planen? (Exportiere die Vorschau vorher, falls du die EventIds brauchst.)')) return;
  const k = voraussetzungen(true, true); if (!k) return;
  try {
    zustand.zeilen = T2.plane(k, kalender, zustand.teilnehmer, jetzt()).map((z) => Object.assign(z, { _auto: z.Betreff }));
    zustand.hinweise = abdeckung();
    zustand.laufId = '';
    speichere(); zeichneVorschau();
    const ohne = zustand.zeilen.filter((z) => z.Status === 'KEIN_SLOT').length;
    melde(`${zustand.zeilen.length - ohne} Termine geplant${ohne ? `, ${ohne} ohne passenden Termin` : ''}.`);
  } catch (e) { melde(e.message, true); }
}
/** Prüft die Zeilen zum Senden lokal gegen die geladenen Kalenderdaten. */
function pruefeZeilen(erzwingen, mitMeldung) {
  if (!zustand.zeilen.length) return [];
  const k = voraussetzungen(false, true); if (!k) return null;
  const ok = T2.pruefeZeilen(k, kalender, zustand.zeilen, jetzt(), erzwingen);
  for (const z of zustand.zeilen) z.geaendert = false;
  speichere(); zeichneVorschau();
  if (mitMeldung) {
    const konflikte = zustand.zeilen.filter((z) => T2.zumSenden(z) && /^(KONFLIKT|FEHLER)/.test(z.Status || '')).length;
    melde(konflikte ? `${konflikte} Termine haben einen Konflikt.` : `Alle ${ok.length} Termine zum Senden sind frei (Stand der Kalenderdaten).`, konflikte > 0);
  }
  return ok;
}
function istProblem(z) { return /^(KONFLIKT|FEHLER|KEIN_SLOT)/.test(z.Status || '') || z.geaendert; }
function sichtbareZeilen() { return $('nur-probleme').checked ? zustand.zeilen.filter(istProblem) : zustand.zeilen; }

function zeileGeaendert(z) {
  z.geaendert = true;
  const d = T2.startVon(z);
  if (d) {
    const ende = T2.plusMin(d, zustand.konfiguration.DauerMinuten || 0);
    z.Ende = T2.uhr(ende); z.Wochentag = TAGE[d.getDay()];
    // automatisch erzeugten Betreff mitziehen, von Hand geänderten behalten
    if (!z.Betreff || z.Betreff === z._auto) {
      z.Betreff = T2.vorlage(zustand.konfiguration.Betreff, T2.vorlagenWerte(z, d)); z._auto = z.Betreff;
    }
    if (z.Status === 'KEIN_SLOT' && !z._manuell) { z.Aktion = 'senden'; z._manuell = true; }
  }
  speichere();
}

function zeichneVorschau() {
  const tb = $('vorschau-tabelle').querySelector('tbody'); tb.replaceChildren();
  const alle = zustand.zeilen;
  const zaehle = (f) => alle.filter(f).length;
  const kz = [
    ['Geplant', zaehle((z) => z.Status === 'GEPLANT')],
    ['Ohne Termin', zaehle((z) => z.Status === 'KEIN_SLOT')],
    ['Konflikte', zaehle((z) => /^(KONFLIKT|FEHLER)/.test(z.Status || ''))],
    ['Gesendet', zaehle((z) => z.Status === 'GESENDET')],
    ['Zum Senden', zaehle(T2.zumSenden)]
  ];
  $('kennzahlen').replaceChildren(...(alle.length ? kz.map(([t, n]) => el('div', { class: 'kennzahl' }, el('b', {}, String(n)), el('span', {}, t))) : []));
  $('plan-hinweise').replaceChildren(...(zustand.hinweise || []).map((h) => el('li', {}, h)));
  $('vorschau-leer').hidden = alle.length > 0;
  $('zaehler-vorschau').textContent = alle.length ? `(${alle.length})` : '';

  let gruppe = null;
  for (const z of sichtbareZeilen()) {
    if (z.Periode !== gruppe) {
      gruppe = z.Periode;
      const m = /^(\d{4})-(\d{2})$/.exec(gruppe || '');
      tb.append(el('tr', { class: 'gruppe' }, el('td', { colspan: '8' }, m ? `${MONATE[Number(m[2]) - 1]} ${m[1]}` : (gruppe || 'Termine'))));
    }
    const gesendet = !!z.EventId;
    const tr = el('tr', { class: [z.geaendert ? 'geaendert' : '', z.Aktion !== 'senden' ? 'aus' : ''].join(' ').trim() });
    const name = `${z.Vorname} ${z.Name}`.trim();
    const datum = el('input', { type: 'date', value: deZuIso(z.Datum), disabled: gesendet, 'aria-label': `Datum für ${name}` });
    const start = el('input', { type: 'time', step: '300', value: z.Start || '', disabled: gesendet, 'aria-label': `Start für ${name}` });
    const betreff = el('input', { type: 'text', value: z.Betreff || '', disabled: gesendet, 'aria-label': `Betreff für ${name}` });
    const haken = el('input', { type: 'checkbox', checked: z.Aktion === 'senden', disabled: gesendet || !z.Datum, 'aria-label': `${name} senden` });
    haken.addEventListener('change', () => { z.Aktion = haken.checked ? 'senden' : 'weglassen'; speichere(); zeichneVorschau(); });
    datum.addEventListener('change', () => { z.Datum = isoZuDe(datum.value); zeileGeaendert(z); zeichneVorschau(); });
    start.addEventListener('change', () => { z.Start = start.value; zeileGeaendert(z); zeichneVorschau(); });
    betreff.addEventListener('change', () => { z.Betreff = betreff.value; speichere(); });
    const detail = statusDetail(z.Status);
    tr.append(
      el('td', {}, haken),
      el('td', {}, el('span', { class: statusKlasse(z.Status), title: z.Status || '' }, statusText(z.Status))),
      el('td', { class: 'datum' }, datum, z.Wochentag ? el('small', { class: 'hilfe' }, ' ' + z.Wochentag.slice(0, 2)) : null),
      el('td', {}, start),
      el('td', { class: 'mono' }, z.Ende || ''),
      el('td', { class: 'person' }, name, el('small', {}, z.Email)),
      el('td', {}, betreff),
      el('td', { class: 'hinweis' }, [detail, z.Hinweis].filter(Boolean).join(' · '))
    );
    tb.append(tr);
  }
}

function exportiereCsv() {
  if (!zustand.zeilen.length) { melde('Keine Vorschau zum Exportieren.', true); return; }
  herunterladen(`vorschau_${stempel()}.csv`, T2.vorschauCsv(zustand.zeilen), 'text/csv;charset=utf-8');
}
async function importiereCsv(e) {
  const datei = e.target.files[0]; e.target.value = ''; if (!datei) return;
  try {
    const zeilen = T2.leseVorschau(new Uint8Array(await datei.arrayBuffer()));
    if (!zeilen.length || !zeilen.some((z) => z.Email)) throw new Error('Keine Vorschau-Zeilen gefunden (Spalten wie beim Export erwartet).');
    zustand.zeilen = zeilen.map((z) => Object.assign(z, { Aktion: z.Aktion || 'senden', _auto: z.Betreff })); zustand.hinweise = [];
    speichere(); zeichneVorschau(); melde(`${zustand.zeilen.length} Zeilen aus „${datei.name}“ geladen.`);
  } catch (err) { melde(err.message, true); }
}

// ---------- Senden ----------
const schluessel = (z) => { const s = T2.startVon(z); return s ? `${z.Email.toLowerCase()}|${T2.tagKey(s).replace(/-/g, '')}${T2.uhr(s).replace(':', '')}` : ''; };
function zeichneSendenZusammenfassung() {
  const n = zustand.zeilen.filter(T2.zumSenden).length;
  const konflikte = zustand.zeilen.filter((z) => T2.zumSenden(z) && /^(KONFLIKT|FEHLER)/.test(z.Status || '')).length;
  $('senden-zusammenfassung').textContent = n
    ? `${n} Einladung${n === 1 ? '' : 'en'} ausgewählt${konflikte ? `, davon ${konflikte} mit Konflikt` : ''}. Das Skript enthält nur Termine ohne Konflikt.`
    : 'Keine Termine zum Senden. Plane zuerst Termine oder wähle in der Vorschau Termine aus.';
  const demo = !!kalender?.demo;
  $('senden-skript-laden').disabled = n === 0 || simulationLaeuft;
  $('senden-skript-kopieren').disabled = n === 0 || simulationLaeuft;
  $('btn-simulieren').hidden = !demo;
  $('btn-simulieren').disabled = n === 0 || simulationLaeuft;
}
function initSenden() {
  $('senden-skript-laden').addEventListener('click', () => sendeSkript(false));
  $('senden-skript-kopieren').addEventListener('click', () => sendeSkript(true));
  $('btn-simulieren').addEventListener('click', simuliereSenden);
  $('btn-stopp').addEventListener('click', () => { stoppAngefordert = true; $('btn-stopp').disabled = true; });
  ablage('erg-ablage', 'erg-datei', async (f) => {
    try { uebernimmErgebnis(leseJsonDatei(await f.text()), f.name); } catch (e) { melde(`„${f.name}“ ist keine Ergebnis-Datei: ${e.message}`, true); }
  });
}
function auftragZeilen() {
  const erzwingen = $('erzwingen').checked;
  const ok = pruefeZeilen(erzwingen, false);
  if (ok === null) return null;
  zeichneSendenZusammenfassung();
  $('senden-protokoll').replaceChildren();
  for (const z of zustand.zeilen.filter((x) => T2.zumSenden(x) && /^(KONFLIKT|FEHLER)/.test(x.Status || ''))) protokoll(z, statusDetail(z.Status));
  if (!ok.length) { melde('Alle ausgewählten Termine haben Konflikte. Bitte in der Vorschau anpassen.', true); return null; }
  return ok;
}
function sendeSkript(kopie) {
  if (kalender?.demo && !confirm('Die Planung beruht auf Demo-Kalenderdaten. Trotzdem ein echtes Sende-Skript erzeugen?')) return;
  const zeilen = auftragZeilen(); if (!zeilen) return;
  const k = T2.pruefeKonfiguration(zustand.konfiguration).k;
  zustand.laufId = zustand.laufId || stempel();
  speichere();
  const daten = T2.sendeAuftrag(k, zeilen.map((z) => Object.assign({}, z, { Id: schluessel(z) })), zustand.laufId);
  daten.Erzwingen = $('erzwingen').checked;
  liefereSkript('terminplaner2-senden.ps1', psSkript('ps-senden', daten), kopie);
}
function uebernimmErgebnis(roh, name) {
  const liste = Array.isArray(roh.Ergebnisse) ? roh.Ergebnisse : (roh.Ergebnisse ? [roh.Ergebnisse] : null);
  if (!liste) throw new Error('Eintrag „Ergebnisse“ fehlt.');
  const nachId = new Map(liste.map((e) => [String(e.Id).toLowerCase(), e]));
  let gesendet = 0, andere = 0;
  $('senden-protokoll').replaceChildren();
  for (const z of zustand.zeilen) {
    const e = nachId.get(schluessel(z));
    if (!e || z.EventId) continue;
    z.Status = String(e.Status || '');
    if (e.EventId) { z.EventId = String(e.EventId); gesendet++; } else andere++;
    protokoll(z, statusDetail(z.Status));
  }
  speichere(); zeichneVorschau(); zeichneSendenZusammenfassung();
  if (!gesendet && !andere) melde(`„${name}“ passt zu keinem Termin in der Vorschau.`, true);
  else melde(`Ergebnis übernommen: ${gesendet} gesendet${andere ? `, ${andere} nicht gesendet` : ''}.`, andere > 0);
}
function protokoll(z, text) {
  $('senden-protokoll').append(el('li', {}, el('span', { class: statusKlasse(z.Status) }, statusText(z.Status)),
    el('span', {}, `${z.Datum} ${z.Start} · ${z.Vorname} ${z.Name}`), el('span', { class: 'hilfe' }, text || '')));
}
async function simuliereSenden() {
  if (simulationLaeuft) return;
  const auftrag = auftragZeilen(); if (!auftrag) return;
  simulationLaeuft = true; stoppAngefordert = false;
  zeichneSendenZusammenfassung();
  $('btn-stopp').hidden = false; $('btn-stopp').disabled = false; $('fortschritt').hidden = false;
  let ok = 0;
  const fortschritt = (i) => {
    $('fortschritt-fuellung').style.width = `${Math.round((i / auftrag.length) * 100)}%`;
    $('fortschritt-text').textContent = `${i} von ${auftrag.length} verarbeitet · ${ok} gesendet (simuliert)`;
  };
  fortschritt(0);
  for (let i = 0; i < auftrag.length; i++) {
    if (stoppAngefordert) break;
    await new Promise((r) => setTimeout(r, 120));
    const z = auftrag[i];
    z.Status = 'GESENDET'; z.EventId = `DEMO-${Date.now().toString(36)}-${i + 1}`; ok++;
    speichere(); protokoll(z, 'simuliert'); fortschritt(i + 1);
  }
  simulationLaeuft = false;
  $('btn-stopp').hidden = true;
  zeichneVorschau(); zeichneSendenZusammenfassung();
  melde(stoppAngefordert ? `Gestoppt. ${ok} Einladungen simuliert.` : `Fertig. ${ok} Einladungen simuliert, nichts wurde wirklich gesendet.`);
}

// ---------- Start ----------
document.addEventListener('DOMContentLoaded', () => {
  $('btn-zuruecksetzen').addEventListener('click', () => {
    if (!confirm('Konfiguration, Teilnehmer, Kalenderdaten und Vorschau löschen?')) return;
    localStorage.removeItem(SPEICHER); localStorage.removeItem(SPEICHER_KALENDER);
    location.reload();
  });
  initKonfiguration(); initTeilnehmer(); initKalender(); initVorschau(); initSenden(); initReiter();
  pruefeKonfiguration();
});

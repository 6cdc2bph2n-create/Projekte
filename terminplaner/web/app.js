/* Terminplaner – Browser-Oberfläche. Spricht nur mit dem lokalen PowerShell-Server. */
'use strict';

const SPEICHER = 'terminplaner.v1';
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const WERKTAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];
const VARIABLEN = ['Monat', 'MonatZahl', 'Jahr', 'Datum', 'Uhrzeit', 'Wochentag', 'Vorname', 'Name', 'Email'];
const LAENDER = [
  ['DE', 'Nur bundesweite Feiertage'], ['BW', 'Baden-Württemberg'], ['BY', 'Bayern'], ['BE', 'Berlin'], ['BB', 'Brandenburg'],
  ['HB', 'Bremen'], ['HH', 'Hamburg'], ['HE', 'Hessen'], ['MV', 'Mecklenburg-Vorpommern'], ['NI', 'Niedersachsen'],
  ['NW', 'Nordrhein-Westfalen'], ['RP', 'Rheinland-Pfalz'], ['SL', 'Saarland'], ['SN', 'Sachsen'], ['ST', 'Sachsen-Anhalt'],
  ['SH', 'Schleswig-Holstein'], ['TH', 'Thüringen']
];

const $ = (id) => document.getElementById(id);

// ---------- Sitzung ----------
const token = (() => {
  const url = new URL(location.href);
  const t = url.searchParams.get('t');
  if (t) {
    sessionStorage.setItem('terminplaner.token', t);
    url.searchParams.delete('t');
    history.replaceState(null, '', url.pathname + url.search);
    return t;
  }
  return sessionStorage.getItem('terminplaner.token') || '';
})();

let zustand = ladeZustand();
let server = { angemeldet: false, ich: null, demo: false, heute: null };
let sendenLaeuft = false;
let stoppAngefordert = false;

async function api(pfad, daten) {
  const opt = { method: daten === undefined ? 'GET' : 'POST', headers: { 'X-Terminplaner-Token': token } };
  if (daten !== undefined) {
    opt.headers['Content-Type'] = 'application/json';
    opt.body = JSON.stringify(daten);
  }
  let antwort;
  try {
    antwort = await fetch(pfad, opt);
  } catch (e) {
    throw new Error('Keine Verbindung zum Terminplaner. Läuft das PowerShell-Fenster noch?');
  }
  let json = {};
  try { json = await antwort.json(); } catch (e) { /* leer */ }
  if (!antwort.ok) {
    const f = new Error(json.fehler || `Fehler ${antwort.status}`);
    f.status = antwort.status;
    throw f;
  }
  return json;
}

// ---------- Zustand ----------
function standardKonfiguration() {
  const heute = new Date();
  const naechsterMonat = new Date(heute.getFullYear(), heute.getMonth() + 1, 1);
  const montag = new Date(heute);
  montag.setDate(heute.getDate() + ((8 - heute.getDay()) % 7 || 7));
  const bis = new Date(montag); bis.setDate(montag.getDate() + 11);
  return {
    Modus: 'Monatlich',
    Einmalig: { Von: isoDatum(montag), Bis: isoDatum(bis) },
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

function ladeZustand() {
  try {
    const z = JSON.parse(localStorage.getItem(SPEICHER));
    if (z && z.konfiguration) return Object.assign({ teilnehmer: [], warnungen: [], zeilen: [], hinweise: [], tab: 'konfiguration' }, z);
  } catch (e) { /* neu anfangen */ }
  return { konfiguration: standardKonfiguration(), teilnehmer: [], warnungen: [], zeilen: [], hinweise: [], tab: 'konfiguration' };
}
function speichere() { localStorage.setItem(SPEICHER, JSON.stringify(zustand)); }

// ---------- Hilfen ----------
function isoDatum(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function deZuIso(s) { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s || ''); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; }
function isoZuDe(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${m[3]}.${m[2]}.${m[1]}` : ''; }
function alsDatum(de, uhr) {
  const iso = deZuIso(de); if (!iso || !/^\d{1,2}:\d{2}/.test(uhr || '')) return null;
  const [j, mo, t] = iso.split('-').map(Number); const [h, mi] = uhr.split(':').map(Number);
  return new Date(j, mo - 1, t, h, mi);
}
function uhrzeit(d) { return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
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
function vorlage(text, werte) {
  return (text || '').replace(/\{([^{}]*)\}/g, (ganz, name) => (name in werte ? werte[name] : ganz));
}
function vorlagenWerte(t, d) {
  return {
    Monat: MONATE[d.getMonth()], MonatZahl: String(d.getMonth() + 1).padStart(2, '0'), Jahr: String(d.getFullYear()),
    Datum: `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`,
    Uhrzeit: uhrzeit(d), Wochentag: TAGE[d.getDay()], Vorname: t.Vorname || '', Name: t.Name || '', Email: t.Email || ''
  };
}
function zuBase64(buffer) {
  const bytes = new Uint8Array(buffer); let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function herunterladen(name, inhalt, typ) {
  const blob = new Blob([inhalt], { type: typ });
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
let meldungTimer;
function melde(text, fehler = false) {
  const m = $('meldung');
  m.textContent = text; m.classList.toggle('fehler', fehler); m.hidden = false;
  clearTimeout(meldungTimer); meldungTimer = setTimeout(() => { m.hidden = true; }, fehler ? 8000 : 4000);
}
async function beschaeftigt(text, arbeit) {
  $('beschaeftigt-text').textContent = text; $('beschaeftigt').hidden = false;
  try { return await arbeit(); } finally { $('beschaeftigt').hidden = true; }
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

// ---------- Reiter ----------
const REITER = ['konfiguration', 'teilnehmer', 'vorschau', 'senden'];
function zeigeReiter(name) {
  zustand.tab = name; speichere();
  for (const r of REITER) {
    $('tab-' + r).setAttribute('aria-selected', String(r === name));
    $('tab-' + r).tabIndex = r === name ? 0 : -1;
    $('schritt-' + r).hidden = r !== name;
  }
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

// ---------- Anmeldung ----------
async function aktualisiereStatus() {
  try { server = await api('/api/status'); } catch (e) { melde(e.message, true); return; }
  const chip = $('anmeldestatus');
  chip.textContent = server.angemeldet ? `${server.ich.Name || ''} <${server.ich.Email}>`.trim() : 'Nicht angemeldet';
  chip.classList.toggle('angemeldet', !!server.angemeldet);
  $('btn-anmelden').hidden = !!server.angemeldet;
  $('btn-abmelden').hidden = !server.angemeldet;
  $('demo-hinweis').hidden = !server.demo;
  if (server.demo) $('btn-anmelden').textContent = 'Demo-Anmeldung';
}
async function anmelden() {
  const k = zustand.konfiguration;
  await beschaeftigt('Anmeldung bei Microsoft 365 … (Browserfenster von Microsoft beachten)', async () => {
    try {
      await api('/api/anmelden', { clientId: k.ClientId || null, tenantId: k.TenantId || null });
      await aktualisiereStatus();
      melde('Angemeldet.');
    } catch (e) { melde('Anmeldung fehlgeschlagen: ' + e.message, true); }
  });
}
async function abmelden() {
  try { await api('/api/abmelden', {}); } catch (e) { melde(e.message, true); }
  await aktualisiereStatus();
}
async function beenden() {
  if (!confirm('Terminplaner beenden? Die Eingaben bleiben im Browser gespeichert.')) return;
  try { await api('/api/beenden', {}); } catch (e) { /* Server ist schon weg */ }
  document.body.replaceChildren(el('main', {}, el('h1', {}, 'Terminplaner beendet'), el('p', {}, 'Du kannst dieses Fenster schließen. Neu starten mit Start-Terminplaner.cmd.')));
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
    zeichneSperrtage(); speichere(); pruefeKonfigurationVerzoegert();
  });
  $('cfg-speichern').addEventListener('click', () => herunterladen('config.json', JSON.stringify(zustand.konfiguration, null, 2), 'application/json'));
  $('cfg-laden').addEventListener('change', async (e) => {
    const datei = e.target.files[0]; e.target.value = ''; if (!datei) return;
    try {
      const k = JSON.parse(await datei.text());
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
  leseFormular(); speichere(); zeigeModusFelder(); zeichneTextVorschau(); pruefeKonfigurationVerzoegert();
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
      zeichneSperrtage(); speichere(); pruefeKonfigurationVerzoegert();
    } }, '×')));
  }
}
function zeichneTextVorschau() {
  const k = zustand.konfiguration;
  const tn = zustand.teilnehmer[0] || { Vorname: 'Anna', Name: 'Müller', Email: 'anna.mueller@firma.de' };
  const w = vorlagenWerte(tn, beispielTermin(k));
  $('betreff-vorschau').textContent = vorlage(k.Betreff, w);
  $('text-vorschau').textContent = vorlage(k.Text, w);
}

function beispielTermin(k) {
  // erster erlaubter Wochentag im geplanten Zeitraum, zur frühesten Startzeit
  let d;
  if (k.Modus === 'Einmalig' && /^\d{4}-\d{2}-\d{2}$/.test(k.Einmalig?.Von || '')) {
    const [j, m, t] = k.Einmalig.Von.split('-').map(Number); d = new Date(j, m - 1, t);
  } else if (k.Monatlich?.Jahr) {
    d = new Date(k.Monatlich.Jahr, (k.Monatlich.StartMonat || 1) - 1, 1);
  } else { d = new Date(); }
  const wt = k.Wochentage || {};
  for (let i = 0; i < 14; i++) {
    const w = wt[TAGE[d.getDay()]];
    if (w) { const [h, mi] = (w.FruehesterStart || '10:00').split(':').map(Number); d.setHours(h || 0, mi || 0, 0, 0); return d; }
    d.setDate(d.getDate() + 1);
  }
  d.setHours(10, 0, 0, 0); return d;
}

let pruefTimer;
function pruefeKonfigurationVerzoegert() { clearTimeout(pruefTimer); pruefTimer = setTimeout(pruefeKonfiguration, 400); }
async function pruefeKonfiguration() {
  let erg;
  try { erg = await api('/api/konfiguration/pruefen', { konfiguration: zustand.konfiguration }); }
  catch (e) { return null; }
  document.querySelectorAll('.feldfehler').forEach((p) => { p.textContent = ''; });
  document.querySelectorAll('#cfg-form [aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
  const box = $('cfg-fehler');
  const fehler = erg.fehler || [];
  const ohneFeld = [];
  for (const f of fehler) {
    const feld = f.Feld || '';
    const ziel = document.querySelector(`.feldfehler[data-feld="${CSS.escape(feld)}"]`)
      || document.querySelector(`.feldfehler[data-feld="${CSS.escape(feld.split('.')[0])}"]`);
    if (ziel) {
      ziel.textContent = ziel.textContent ? ziel.textContent + ' ' + f.Meldung : f.Meldung;
      const eingabe = $(feld) || $(feld.split('.')[0]);
      if (eingabe && 'value' in eingabe) eingabe.setAttribute('aria-invalid', 'true');
    } else ohneFeld.push(f.Meldung);
  }
  box.hidden = fehler.length === 0;
  box.replaceChildren(el('strong', {}, `Die Konfiguration hat ${fehler.length} Fehler.`),
    ohneFeld.length ? el('ul', {}, ohneFeld.map((m) => el('li', {}, m))) : null);
  return erg.ok;
}

// ---------- Teilnehmer ----------
function initTeilnehmer() {
  const ablage = $('ablage');
  ['dragenter', 'dragover'].forEach((t) => ablage.addEventListener(t, (e) => { e.preventDefault(); ablage.classList.add('ziehen'); }));
  ['dragleave', 'drop'].forEach((t) => ablage.addEventListener(t, () => ablage.classList.remove('ziehen')));
  ablage.addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) ladeTeilnehmer(f); });
  ablage.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('tn-datei').click(); } });
  $('tn-datei').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) ladeTeilnehmer(f); });
  zeichneTeilnehmer();
}
async function ladeTeilnehmer(datei) {
  try {
    const erg = await api('/api/teilnehmer', { name: datei.name, inhalt: zuBase64(await datei.arrayBuffer()) });
    zustand.teilnehmer = erg.teilnehmer || []; zustand.warnungen = erg.warnungen || [];
    speichere(); zeichneTeilnehmer(); zeichneTextVorschau();
    melde(`${zustand.teilnehmer.length} Teilnehmer aus „${datei.name}“ geladen.`);
  } catch (e) { melde(e.message, true); }
}
function zeichneTeilnehmer() {
  const tb = $('tn-tabelle').querySelector('tbody'); tb.replaceChildren();
  for (const t of zustand.teilnehmer) tb.append(el('tr', {}, el('td', {}, t.Name), el('td', {}, t.Vorname), el('td', { class: 'mono' }, t.Email)));
  $('tn-warnungen').replaceChildren(...zustand.warnungen.map((w) => el('li', {}, w)));
  $('tn-leer').hidden = zustand.teilnehmer.length > 0;
  $('zaehler-teilnehmer').textContent = zustand.teilnehmer.length ? `(${zustand.teilnehmer.length})` : '';
}

// ---------- Planen & Vorschau ----------
function initVorschau() {
  $('btn-planen').addEventListener('click', planen);
  $('btn-pruefen').addEventListener('click', () => pruefeZeilen(false));
  $('btn-export').addEventListener('click', exportiereCsv);
  $('vorschau-import').addEventListener('change', importiereCsv);
  $('nur-probleme').addEventListener('change', zeichneVorschau);
  $('alle-senden').addEventListener('change', (e) => {
    for (const z of sichtbareZeilen()) if (!z.EventId && z.Datum) z.Aktion = e.target.checked ? 'senden' : 'weglassen';
    speichere(); zeichneVorschau();
  });
  zeichneVorschau();
}
async function voraussetzungen(mitTeilnehmern) {
  if (!server.angemeldet) { melde('Bitte zuerst bei Microsoft 365 anmelden (oben rechts).', true); return false; }
  const ok = await pruefeKonfiguration();
  if (ok === false) { zeigeReiter('konfiguration'); melde('Die Konfiguration hat Fehler.', true); return false; }
  if (mitTeilnehmern && !zustand.teilnehmer.length) { zeigeReiter('teilnehmer'); melde('Bitte zuerst eine Teilnehmerliste laden.', true); return false; }
  return true;
}
async function planen() {
  if (zustand.zeilen.some((z) => z.EventId) && !confirm('Die aktuelle Vorschau enthält bereits gesendete Termine. Trotzdem neu planen? (Exportiere die Vorschau vorher, falls du die EventIds brauchst.)')) return;
  if (!(await voraussetzungen(true))) return;
  await beschaeftigt('Lese Kalender und suche Termine …', async () => {
    try {
      const erg = await api('/api/planen', { konfiguration: zustand.konfiguration, teilnehmer: zustand.teilnehmer });
      zustand.zeilen = (erg.zeilen || []).map((z) => Object.assign(z, { _auto: z.Betreff }));
      zustand.hinweise = erg.hinweise || [];
      speichere(); zeichneVorschau();
      const ohne = zustand.zeilen.filter((z) => z.Status === 'KEIN_SLOT').length;
      melde(`${zustand.zeilen.length - ohne} Termine geplant${ohne ? `, ${ohne} ohne passenden Termin` : ''}.`);
    } catch (e) { melde(e.message, true); }
  });
}
async function pruefeZeilen(erzwingen) {
  if (!zustand.zeilen.length) return;
  if (!(await voraussetzungen(false))) return false;
  return beschaeftigt('Prüfe Termine gegen die aktuellen Kalender …', async () => {
    try {
      const erg = await api('/api/pruefen', { konfiguration: zustand.konfiguration, zeilen: zustand.zeilen, erzwingen });
      erg.zeilen.forEach((neu, i) => {
        const alt = zustand.zeilen[i];
        alt.Status = neu.Status; alt.geaendert = false;
      });
      speichere(); zeichneVorschau();
      const konflikte = zustand.zeilen.filter((z) => (z.Status || '').startsWith('KONFLIKT')).length;
      melde(konflikte ? `${konflikte} Termine haben einen Konflikt.` : `Alle ${erg.geprueft} geprüften Termine sind frei.`, konflikte > 0);
      return true;
    } catch (e) { melde(e.message, true); return false; }
  });
}
function istProblem(z) { return /^(KONFLIKT|FEHLER|KEIN_SLOT)/.test(z.Status || '') || z.geaendert; }
function sichtbareZeilen() { return $('nur-probleme').checked ? zustand.zeilen.filter(istProblem) : zustand.zeilen; }

function zeileGeaendert(z) {
  z.geaendert = true;
  const d = alsDatum(z.Datum, z.Start);
  if (d) {
    const ende = new Date(d.getTime() + (zustand.konfiguration.DauerMinuten || 0) * 60000);
    z.Ende = uhrzeit(ende); z.Wochentag = TAGE[d.getDay()];
    // automatisch erzeugten Betreff mitziehen, von Hand geänderten behalten
    if (!z.Betreff || z.Betreff === z._auto) {
      z.Betreff = vorlage(zustand.konfiguration.Betreff, vorlagenWerte(z, d)); z._auto = z.Betreff;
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
    ['Zum Senden', zaehle(zumSenden)]
  ];
  $('kennzahlen').replaceChildren(...(alle.length ? kz.map(([t, n]) => el('div', { class: 'kennzahl' }, el('b', {}, String(n)), el('span', {}, t))) : []));
  $('plan-hinweise').replaceChildren(...zustand.hinweise.map((h) => el('li', {}, h)));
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

async function exportiereCsv() {
  if (!zustand.zeilen.length) { melde('Keine Vorschau zum Exportieren.', true); return; }
  try {
    const erg = await api('/api/vorschau/export', { zeilen: zustand.zeilen });
    const stempel = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
    herunterladen(`vorschau_${stempel}.csv`, '﻿' + erg.csv, 'text/csv;charset=utf-8');
  } catch (e) { melde(e.message, true); }
}
async function importiereCsv(e) {
  const datei = e.target.files[0]; e.target.value = ''; if (!datei) return;
  try {
    const erg = await api('/api/vorschau/import', { inhalt: zuBase64(await datei.arrayBuffer()) });
    zustand.zeilen = (erg.zeilen || []).map((z) => Object.assign(z, { _auto: z.Betreff })); zustand.hinweise = [];
    speichere(); zeichneVorschau(); melde(`${zustand.zeilen.length} Zeilen aus „${datei.name}“ geladen.`);
  } catch (err) { melde(err.message, true); }
}

// ---------- Senden ----------
function zumSenden(z) { return z.Aktion === 'senden' && !z.EventId && z.Datum && z.Start; }
function zeichneSendenZusammenfassung() {
  const n = zustand.zeilen.filter(zumSenden).length;
  const konflikte = zustand.zeilen.filter((z) => zumSenden(z) && (z.Status || '').startsWith('KONFLIKT')).length;
  $('senden-zusammenfassung').textContent = n
    ? `${n} Einladung${n === 1 ? '' : 'en'} bereit zum Senden${konflikte ? `, davon ${konflikte} mit Konflikt` : ''}. Vor dem Senden werden alle Termine noch einmal gegen die Kalender geprüft.`
    : 'Keine Termine zum Senden. Plane zuerst Termine oder wähle in der Vorschau Termine aus.';
  $('btn-senden').disabled = n === 0 || sendenLaeuft;
}
function initSenden() {
  $('btn-senden').addEventListener('click', senden);
  $('btn-stopp').addEventListener('click', () => { stoppAngefordert = true; $('btn-stopp').disabled = true; });
}
function protokoll(z, text) {
  $('senden-protokoll').append(el('li', {}, el('span', { class: statusKlasse(z.Status) }, statusText(z.Status)),
    el('span', {}, `${z.Datum} ${z.Start} · ${z.Vorname} ${z.Name}`), el('span', { class: 'hilfe' }, text || '')));
}
async function senden() {
  if (sendenLaeuft) return;
  const erzwingen = $('erzwingen').checked;
  const anzahl = zustand.zeilen.filter(zumSenden).length;
  if (!anzahl) return;
  if (!server.demo && !confirm(`${anzahl} Einladung${anzahl === 1 ? '' : 'en'} jetzt an die Teilnehmer senden?`)) return;
  const geprueft = await pruefeZeilen(erzwingen);
  if (!geprueft) return;
  const auftrag = zustand.zeilen.filter((z) => zumSenden(z) && !/^(KONFLIKT|FEHLER)/.test(z.Status || ''));
  $('senden-protokoll').replaceChildren();
  for (const z of zustand.zeilen.filter((z) => zumSenden(z) && /^KONFLIKT/.test(z.Status || ''))) protokoll(z, statusDetail(z.Status));
  if (!auftrag.length) { melde('Alle ausgewählten Termine haben Konflikte. Bitte in der Vorschau anpassen.', true); zeichneSendenZusammenfassung(); return; }

  sendenLaeuft = true; stoppAngefordert = false;
  $('btn-senden').disabled = true; $('btn-stopp').hidden = false; $('btn-stopp').disabled = false; $('fortschritt').hidden = false;
  let ok = 0; let fehler = 0;
  const fortschritt = (i) => {
    $('fortschritt-fuellung').style.width = `${Math.round((i / auftrag.length) * 100)}%`;
    $('fortschritt-text').textContent = `${i} von ${auftrag.length} verarbeitet · ${ok} gesendet${fehler ? ` · ${fehler} Fehler` : ''}`;
  };
  fortschritt(0);
  for (let i = 0; i < auftrag.length; i++) {
    if (stoppAngefordert) break;
    const z = auftrag[i];
    try {
      const erg = await api('/api/senden', { konfiguration: zustand.konfiguration, zeile: z });
      Object.assign(z, { Status: erg.zeile.Status, EventId: erg.zeile.EventId, Betreff: erg.zeile.Betreff });
    } catch (e) {
      z.Status = 'FEHLER: ' + e.message;
      if (e.status === 401) stoppAngefordert = true;
    }
    if (z.Status === 'GESENDET') ok++; else fehler++;
    speichere(); protokoll(z, z.Status === 'GESENDET' ? '' : statusDetail(z.Status)); fortschritt(i + 1);
  }
  sendenLaeuft = false;
  $('btn-stopp').hidden = true;
  zeichneVorschau(); zeichneSendenZusammenfassung();
  melde(stoppAngefordert ? `Gestoppt. ${ok} Einladungen gesendet.` : `Fertig. ${ok} Einladungen gesendet${fehler ? `, ${fehler} Fehler` : ''}.`, fehler > 0);
}

// ---------- Start ----------
document.addEventListener('DOMContentLoaded', async () => {
  $('btn-anmelden').addEventListener('click', anmelden);
  $('btn-abmelden').addEventListener('click', abmelden);
  $('btn-beenden').addEventListener('click', beenden);
  initKonfiguration(); initTeilnehmer(); initVorschau(); initSenden(); initReiter();
  if (!token) { melde('Sitzungstoken fehlt. Bitte die Adresse aus dem PowerShell-Fenster öffnen.', true); return; }
  await aktualisiereStatus();
  pruefeKonfiguration();
});

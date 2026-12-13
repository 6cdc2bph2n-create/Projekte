/* Terminplaner2 – Planungslogik ohne Oberfläche. Läuft im Browser und in Node (Tests). */
'use strict';

const T2 = (() => {
  const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const WERKTAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];
  const VARIABLEN = ['Monat', 'MonatZahl', 'Jahr', 'Datum', 'Uhrzeit', 'Wochentag', 'Vorname', 'Name', 'Email'];
  const LAENDER = ['BW', 'BY', 'BE', 'BB', 'HB', 'HH', 'HE', 'MV', 'NI', 'NW', 'RP', 'SL', 'SN', 'ST', 'SH', 'TH', 'DE'];
  const SPALTEN = ['Aktion', 'Status', 'Periode', 'Datum', 'Wochentag', 'Start', 'Ende', 'Vorname', 'Name', 'Email', 'Betreff', 'Hinweis', 'EventId'];
  const WT_ALIAS = {
    montag: 1, monday: 1, mo: 1, dienstag: 2, tuesday: 2, di: 2, mittwoch: 3, wednesday: 3, mi: 3,
    donnerstag: 4, thursday: 4, do: 4, freitag: 5, friday: 5, fr: 5, samstag: 6, saturday: 6, sa: 6, sonntag: 0, sunday: 0, so: 0
  };
  const MIN = 60000;

  // ---------- Datum und Zeit (Wanduhrzeit der konfigurierten Zeitzone) ----------
  const z2 = (n) => String(n).padStart(2, '0');
  const tagKey = (d) => `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}`;
  const datumDe = (d) => `${z2(d.getDate())}.${z2(d.getMonth() + 1)}.${d.getFullYear()}`;
  const uhr = (d) => `${z2(d.getHours())}:${z2(d.getMinutes())}`;
  const nurTag = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const plusTage = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
  const plusMin = (d, n) => new Date(d.getTime() + n * MIN);

  function parseDatum(s) {
    if (s instanceof Date) return nurTag(s);
    s = String(s ?? '').trim();
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(s);
    if (m) return gueltig(+m[1], +m[2], +m[3]);
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(s);
    if (m) return gueltig(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
    return null;
  }
  function gueltig(j, mo, t) {
    const d = new Date(j, mo - 1, t);
    return d.getFullYear() === j && d.getMonth() === mo - 1 && d.getDate() === t ? d : null;
  }
  function parseUhr(s) {
    const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(s ?? '').trim());
    if (!m || +m[1] > 23 || +m[2] > 59) return null;
    return +m[1] * 60 + +m[2];
  }
  function parseZeit(s) {
    // 'yyyy-MM-ddTHH:mm[:ss[.fffffff]]' als Wanduhrzeit
    const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(s ?? ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
  }
  const mitUhr = (tag, minuten) => new Date(tag.getFullYear(), tag.getMonth(), tag.getDate(), Math.floor(minuten / 60), minuten % 60);

  // ---------- Feiertage ----------
  function ostersonntag(j) {
    const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const monat = Math.floor((h + l - 7 * m + 114) / 31), tag = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(j, monat - 1, tag);
  }
  function feiertage(j, land) {
    land = String(land || '').toUpperCase();
    if (!LAENDER.includes(land)) throw new Error(`Unbekanntes Bundesland '${land}'`);
    const o = ostersonntag(j);
    const f = (m, t) => new Date(j, m - 1, t);
    const l = [];
    const neu = (d, n) => l.push({ datum: d, name: n });
    neu(f(1, 1), 'Neujahr'); neu(plusTage(o, -2), 'Karfreitag'); neu(plusTage(o, 1), 'Ostermontag');
    neu(f(5, 1), 'Tag der Arbeit'); neu(plusTage(o, 39), 'Christi Himmelfahrt'); neu(plusTage(o, 50), 'Pfingstmontag');
    neu(f(10, 3), 'Tag der Deutschen Einheit'); neu(f(12, 25), '1. Weihnachtstag'); neu(f(12, 26), '2. Weihnachtstag');
    if (['BW', 'BY', 'ST'].includes(land)) neu(f(1, 6), 'Heilige Drei Könige');
    if ((land === 'BE' && j >= 2019) || (land === 'MV' && j >= 2023)) neu(f(3, 8), 'Internationaler Frauentag');
    if (land === 'BB') { neu(o, 'Ostersonntag'); neu(plusTage(o, 49), 'Pfingstsonntag'); }
    if (['BW', 'BY', 'HE', 'NW', 'RP', 'SL'].includes(land)) neu(plusTage(o, 60), 'Fronleichnam');
    if (land === 'SL') neu(f(8, 15), 'Mariä Himmelfahrt');
    if (land === 'TH' && j >= 2019) neu(f(9, 20), 'Weltkindertag');
    if (['BB', 'MV', 'SN', 'ST', 'TH'].includes(land) || (['HB', 'HH', 'NI', 'SH'].includes(land) && j >= 2018)) neu(f(10, 31), 'Reformationstag');
    if (['BW', 'BY', 'NW', 'RP', 'SL'].includes(land)) neu(f(11, 1), 'Allerheiligen');
    if (land === 'SN') { let d = f(11, 22); while (d.getDay() !== 3) d = plusTage(d, -1); neu(d, 'Buß- und Bettag'); }
    return l.sort((a, b) => a.datum - b.datum);
  }

  // ---------- Vorlagen ----------
  function unbekannteVariablen(text) {
    return [...String(text || '').matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]).filter((n) => !VARIABLEN.includes(n));
  }
  function vorlagenWerte(t, d) {
    return {
      Monat: MONATE[d.getMonth()], MonatZahl: z2(d.getMonth() + 1), Jahr: String(d.getFullYear()), Datum: datumDe(d),
      Uhrzeit: uhr(d), Wochentag: TAGE[d.getDay()], Vorname: t.Vorname || '', Name: t.Name || '', Email: t.Email || ''
    };
  }
  function vorlage(text, werte) {
    return String(text || '').replace(/\{([^{}]*)\}/g, (ganz, n) => (n in werte ? werte[n] : ganz));
  }

  // ---------- Konfiguration ----------
  /** Prüft und normalisiert. Liefert { k, fehler: [{feld, meldung}] }; k ist null bei Fehlern. */
  function pruefeKonfiguration(roh) {
    const fehler = [];
    const F = (feld, meldung) => fehler.push({ feld, meldung });
    roh = roh || {};
    const k = {};
    const modus = String(roh.Modus || '').toLowerCase();
    if (modus === 'einmalig') k.Modus = 'Einmalig';
    else if (modus === 'monatlich') k.Modus = 'Monatlich';
    else F('Modus', `Modus muss 'Einmalig' oder 'Monatlich' sein.`);
    if (k.Modus === 'Einmalig') {
      k.Von = parseDatum(roh.Einmalig?.Von); k.Bis = parseDatum(roh.Einmalig?.Bis);
      if (!k.Von) F('Einmalig.Von', 'Startdatum fehlt.');
      if (!k.Bis) F('Einmalig.Bis', 'Enddatum fehlt.');
      if (k.Von && k.Bis && k.Bis < k.Von) F('Einmalig.Bis', 'Das Enddatum liegt vor dem Startdatum.');
    }
    if (k.Modus === 'Monatlich') {
      k.Jahr = Number(roh.Monatlich?.Jahr); k.StartMonat = Number(roh.Monatlich?.StartMonat ?? 1); k.AnzahlMonate = Number(roh.Monatlich?.AnzahlMonate ?? 12);
      if (!(k.Jahr >= 2000 && k.Jahr <= 2100)) F('Monatlich.Jahr', 'Jahr fehlt oder ist ungültig.');
      if (!(k.StartMonat >= 1 && k.StartMonat <= 12)) F('Monatlich.StartMonat', 'Startmonat muss zwischen 1 und 12 liegen.');
      if (!(k.AnzahlMonate >= 1 && k.AnzahlMonate <= 24)) F('Monatlich.AnzahlMonate', 'Anzahl Monate muss zwischen 1 und 24 liegen.');
    }
    const zahl = (n, std) => (roh[n] === undefined || roh[n] === null || roh[n] === '' ? std : Number(roh[n]));
    k.DauerMinuten = zahl('DauerMinuten', 0); k.PufferMinuten = zahl('PufferMinuten', 0);
    k.MaxTermineProTag = zahl('MaxTermineProTag', 0); k.SlotRasterMinuten = zahl('SlotRasterMinuten', 15);
    if (!(k.DauerMinuten >= 1 && k.DauerMinuten <= 480)) F('DauerMinuten', 'Dauer muss zwischen 1 und 480 Minuten liegen.');
    if (!(k.PufferMinuten >= 0)) F('PufferMinuten', 'Puffer darf nicht negativ sein.');
    if (!(k.MaxTermineProTag >= 0)) F('MaxTermineProTag', 'Höchstzahl darf nicht negativ sein (0 = unbegrenzt).');
    if (!(k.SlotRasterMinuten >= 5 && k.SlotRasterMinuten <= 120)) F('SlotRasterMinuten', 'Raster muss zwischen 5 und 120 Minuten liegen.');

    k.Wochentage = {};
    const wt = roh.Wochentage || {};
    if (!Object.keys(wt).length) F('Wochentage', 'Mindestens ein Wochentag mit frühestem und spätestem Start ist nötig.');
    for (const [name, w] of Object.entries(wt)) {
      const tag = WT_ALIAS[name.trim().toLowerCase()];
      if (tag === undefined) { F('Wochentage', `'${name}' ist kein Wochentag.`); continue; }
      if (tag === 0 || tag === 6) { F('Wochentage', `'${name}' ist Wochenende. Termine am Wochenende sind nicht erlaubt.`); continue; }
      const fr = parseUhr(w?.FruehesterStart), sp = parseUhr(w?.SpaetesterStart);
      if (fr === null || sp === null) { F(`Wochentage.${name}`, `${name}: frühesten und spätesten Start als HH:mm angeben.`); continue; }
      if (sp < fr) { F(`Wochentage.${name}`, `${name}: spätester Start liegt vor dem frühesten.`); continue; }
      if (sp + k.DauerMinuten > 24 * 60) { F(`Wochentage.${name}`, `${name}: Termin würde nach Mitternacht enden.`); continue; }
      k.Wochentage[tag] = { frueh: fr, spaet: sp };
    }
    k.Bundesland = String(roh.Bundesland || 'DE').trim().toUpperCase();
    if (!LAENDER.includes(k.Bundesland)) F('Bundesland', `Bundesland '${k.Bundesland}' ist unbekannt.`);
    k.Sperrtage = new Set();
    for (const s of roh.ZusaetzlicheSperrtage || []) {
      const d = parseDatum(s); if (d) k.Sperrtage.add(tagKey(d)); else F('ZusaetzlicheSperrtage', `'${s}' ist kein Datum.`);
    }
    const vert = String(roh.Verteilung || 'Gleichmaessig').toLowerCase();
    if (/^gleichm(ae|ä)(ss|ß)ig$/.test(vert)) k.Verteilung = 'Gleichmaessig';
    else if (/^fr(ue|ü)hestm(oe|ö)glich$/.test(vert)) k.Verteilung = 'FruehestMoeglich';
    else F('Verteilung', `Verteilung muss 'Gleichmaessig' oder 'FruehestMoeglich' sein.`);
    k.VorlaeufigGiltAlsBelegt = roh.VorlaeufigGiltAlsBelegt !== false;
    k.Zeitzone = roh.Zeitzone || 'W. Europe Standard Time';
    k.TeamsBesprechung = roh.TeamsBesprechung !== false;
    k.Kategorie = roh.Kategorie ?? 'Terminplaner';
    k.ErinnerungMinuten = zahl('ErinnerungMinuten', 15);
    k.ClientId = roh.ClientId || null; k.TenantId = roh.TenantId || null;
    k.Betreff = String(roh.Betreff || ''); k.Text = String(roh.Text || '');
    if (!k.Betreff.trim()) F('Betreff', 'Betreff fehlt.');
    for (const feld of ['Betreff', 'Text']) {
      const u = unbekannteVariablen(k[feld]);
      if (u.length) F(feld, `Unbekannte Variable(n) ${u.map((x) => `{${x}}`).join(', ')}.`);
    }
    return { k: fehler.length ? null : k, fehler };
  }

  function perioden(k, jetzt) {
    const l = [];
    if (k.Modus === 'Einmalig') l.push({ bez: 'Einmalig', von: k.Von, bis: k.Bis });
    else for (let i = 0; i < k.AnzahlMonate; i++) {
      const von = new Date(k.Jahr, k.StartMonat - 1 + i, 1);
      l.push({ bez: `${von.getFullYear()}-${z2(von.getMonth() + 1)}`, von, bis: new Date(von.getFullYear(), von.getMonth() + 1, 0) });
    }
    return l.filter((p) => p.bis >= nurTag(jetzt));
  }
  /** Gesamter Zeitraum, für den Kalenderdaten gebraucht werden: [von, bis) */
  function zeitraum(k, jetzt) {
    const p = perioden(k, jetzt);
    if (!p.length) return null;
    const von = p[0].von < nurTag(jetzt) ? nurTag(jetzt) : p[0].von;
    return { von, bis: plusTage(p[p.length - 1].bis, 1), perioden: p };
  }

  // ---------- Kalenderdaten ----------
  /** Liest die JSON-Ausgabe des Kalender-Skripts. */
  function leseKalender(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('Keine Kalenderdaten.');
    const meta = obj._meta || {};
    const belegt = {};
    const ohne = (obj.OhneVerfuegbarkeit || []).map((e) => String(e).toLowerCase());
    for (const [schluessel, liste] of Object.entries(obj)) {
      if (schluessel === '_meta' || schluessel === 'OhneVerfuegbarkeit') continue;
      belegt[schluessel.toLowerCase()] = (Array.isArray(liste) ? liste : []).map((i) => ({ start: parseZeit(i.Start), ende: parseZeit(i.Ende) }))
        .filter((i) => i.start && i.ende && i.ende > i.start);
    }
    return {
      organisator: String(meta.organisator || '').toLowerCase(), name: meta.name || '',
      von: parseDatum(meta.von), bis: parseDatum(meta.bis), erstellt: meta.erstellt || '', demo: !!meta.demo, belegt, ohne
    };
  }

  // ---------- Planung ----------
  function kontext(k, kal, jetzt) {
    const ctx = { k, org: kal.organisator, jetzt, index: new Map(), tage: new Map(), feiertage: new Map(), jahre: new Set(), unbekannt: new Set(kal.ohne), bekannt: new Set(Object.keys(kal.belegt)) };
    for (const [email, liste] of Object.entries(kal.belegt)) for (const i of liste) belege(ctx, email, i.start, i.ende);
    return ctx;
  }
  function belege(ctx, email, s, e) {
    email = email.toLowerCase();
    for (let t = nurTag(s); t < e; t = plusTage(t, 1)) {
      const key = `${email}|${tagKey(t)}`;
      if (!ctx.index.has(key)) ctx.index.set(key, []);
      ctx.index.get(key).push([s.getTime(), e.getTime()]);
    }
  }
  function frei(ctx, email, s, e) {
    email = email.toLowerCase();
    const a = s.getTime(), b = e.getTime();
    for (let t = nurTag(s); t < e; t = plusTage(t, 1)) {
      const l = ctx.index.get(`${email}|${tagKey(t)}`);
      if (l) for (const [x, y] of l) if (x < b && a < y) return false;
    }
    return true;
  }
  function sperrgrund(ctx, d) {
    const w = d.getDay();
    if (w === 0 || w === 6) return 'Wochenende';
    if (!ctx.k.Wochentage[w]) return `${TAGE[w]} ist kein erlaubter Wochentag`;
    if (!ctx.jahre.has(d.getFullYear())) {
      for (const f of feiertage(d.getFullYear(), ctx.k.Bundesland)) ctx.feiertage.set(tagKey(f.datum), f.name);
      ctx.jahre.add(d.getFullYear());
    }
    const key = tagKey(d);
    if (ctx.feiertage.has(key)) return `Feiertag (${ctx.feiertage.get(key)})`;
    if (ctx.k.Sperrtage.has(key)) return 'Sperrtag';
    return null;
  }
  /** Teilnehmer ohne Frei/Belegt: im Abzug als nicht verfügbar markiert oder gar nicht enthalten. */
  const ohneKalender = (ctx, email) => ctx.unbekannt.has(email.toLowerCase()) || !ctx.bekannt.has(email.toLowerCase());

  function pruefeSlot(ctx, start, email) {
    const k = ctx.k, v = [];
    const ende = plusMin(start, k.DauerMinuten);
    if (start <= ctx.jetzt) v.push('Termin liegt in der Vergangenheit');
    const g = sperrgrund(ctx, start);
    if (g) v.push(g);
    else {
      const f = k.Wochentage[start.getDay()], m = start.getHours() * 60 + start.getMinutes();
      if (m < f.frueh || m > f.spaet) v.push(`Start außerhalb ${hhmm(f.frueh)}–${hhmm(f.spaet)}`);
    }
    if (k.MaxTermineProTag > 0 && (ctx.tage.get(tagKey(start)) || 0) >= k.MaxTermineProTag) v.push(`Tageslimit von ${k.MaxTermineProTag} Terminen erreicht`);
    if (!frei(ctx, ctx.org, plusMin(start, -k.PufferMinuten), plusMin(ende, k.PufferMinuten))) v.push('Organisator belegt (inkl. Puffer)');
    if (!ohneKalender(ctx, email) && !frei(ctx, email, start, ende)) v.push('Teilnehmer belegt');
    return v;
  }
  const hhmm = (m) => `${z2(Math.floor(m / 60))}:${z2(m % 60)}`;
  function vormerken(ctx, start, email) {
    const ende = plusMin(start, ctx.k.DauerMinuten);
    belege(ctx, ctx.org, start, ende);
    if (email.toLowerCase() !== ctx.org) belege(ctx, email, start, ende);
    const key = tagKey(start); ctx.tage.set(key, (ctx.tage.get(key) || 0) + 1);
  }

  function zeile(t, periode, start, k, status, hinweis) {
    const z = { Aktion: 'senden', Status: status, Periode: periode, Datum: '', Wochentag: '', Start: '', Ende: '', Vorname: t.Vorname, Name: t.Name, Email: t.Email, Betreff: '', Hinweis: hinweis || '', EventId: '' };
    if (start) {
      z.Datum = datumDe(start); z.Wochentag = TAGE[start.getDay()]; z.Start = uhr(start); z.Ende = uhr(plusMin(start, k.DauerMinuten));
      z.Betreff = vorlage(k.Betreff, vorlagenWerte(t, start));
    } else z.Aktion = 'weglassen';
    return z;
  }

  /** Plant je Teilnehmer und Zeitraum einen Termin. */
  function plane(k, kal, teilnehmer, jetzt) {
    const ctx = kontext(k, kal, jetzt);
    const zeilen = [];
    for (const p of perioden(k, jetzt)) {
      const tage = [];
      for (let d = p.von < nurTag(jetzt) ? nurTag(jetzt) : p.von; d <= p.bis; d = plusTage(d, 1)) if (!sperrgrund(ctx, d)) tage.push(d);
      for (const t of teilnehmer) {
        const ohne = ohneKalender(ctx, t.Email);
        const hinweis = ohne ? 'Frei/Belegt des Teilnehmers nicht verfügbar, nur eigener Kalender geprüft' : '';
        if (!tage.length) { zeilen.push(zeile(t, p.bez, null, k, 'KEIN_SLOT', 'Keine erlaubten Tage im Zeitraum (Wochentage, Feiertage, Sperrtage, Vergangenheit)')); continue; }
        const reihe = k.Verteilung === 'Gleichmaessig'
          ? [...tage].sort((a, b) => (ctx.tage.get(tagKey(a)) || 0) - (ctx.tage.get(tagKey(b)) || 0) || a - b) : tage;
        let gefunden = null, nLimit = 0, nOrg = 0, nTn = 0;
        for (const d of reihe) {
          if (k.MaxTermineProTag > 0 && (ctx.tage.get(tagKey(d)) || 0) >= k.MaxTermineProTag) { nLimit++; continue; }
          const f = k.Wochentage[d.getDay()];
          for (let m = f.frueh; m <= f.spaet; m += k.SlotRasterMinuten) {
            const s = mitUhr(d, m);
            if (s <= jetzt) continue;
            const e = plusMin(s, k.DauerMinuten);
            if (!frei(ctx, ctx.org, plusMin(s, -k.PufferMinuten), plusMin(e, k.PufferMinuten))) { nOrg++; continue; }
            if (!ohne && !frei(ctx, t.Email, s, e)) { nTn++; continue; }
            gefunden = s; break;
          }
          if (gefunden) break;
        }
        if (gefunden) { vormerken(ctx, gefunden, t.Email); zeilen.push(zeile(t, p.bez, gefunden, k, 'GEPLANT', hinweis)); }
        else {
          const teile = [];
          if (nOrg) teile.push(`${nOrg} Slots Organisator belegt`);
          if (nTn) teile.push(`${nTn} Slots Teilnehmer belegt`);
          if (nLimit) teile.push(`${nLimit} Tage am Tageslimit`);
          let g = 'Kein gemeinsamer freier Slot' + (teile.length ? ': ' + teile.join(', ') : '');
          if (hinweis) g += '. ' + hinweis;
          zeilen.push(zeile(t, p.bez, null, k, 'KEIN_SLOT', g));
        }
      }
    }
    return zeilen;
  }

  const startVon = (z) => { const d = parseDatum(z.Datum), m = parseUhr(z.Start); return d && m !== null ? mitUhr(d, m) : null; };
  const zumSenden = (z) => String(z.Aktion).toLowerCase() === 'senden' && !z.EventId && z.Datum && z.Start;

  /**
   * Prüft alle Zeilen zum Senden erneut gegen Kalender und Regeln (in zeitlicher Reihenfolge).
   * Setzt Status KONFLIKT/FEHLER bzw. GEPLANT. Liefert die zulässigen Zeilen.
   */
  function pruefeZeilen(k, kal, zeilen, jetzt, erzwingen = false) {
    const ctx = kontext(k, kal, jetzt);
    for (const z of zeilen) if (z.EventId) { const d = parseDatum(z.Datum); if (d) ctx.tage.set(tagKey(d), (ctx.tage.get(tagKey(d)) || 0) + 1); }
    const auftrag = [];
    for (const z of zeilen.filter(zumSenden)) {
      const s = startVon(z);
      if (!s) { z.Status = `FEHLER: Datum '${z.Datum}' oder Start '${z.Start}' unlesbar`; continue; }
      if (!/^[^@\s;,<>"]+@[^@\s;,<>"]+\.[^@\s;,<>"]{2,}$/.test(z.Email)) { z.Status = 'FEHLER: ungültige E-Mail'; continue; }
      auftrag.push({ z, s });
    }
    auftrag.sort((a, b) => a.s - b.s);
    const ok = [];
    for (const { z, s } of auftrag) {
      if (s.getDay() === 0 || s.getDay() === 6) { z.Status = 'KONFLIKT: Wochenende'; continue; }
      const v = pruefeSlot(ctx, s, z.Email);
      if (v.length && !erzwingen) { z.Status = 'KONFLIKT: ' + v.join('; '); continue; }
      vormerken(ctx, s, z.Email);
      if (/^(KONFLIKT|FEHLER|KEIN_SLOT)/.test(z.Status || '')) z.Status = 'GEPLANT';
      ok.push(z);
    }
    return ok;
  }

  // ---------- CSV ----------
  function dekodiere(bytes) {
    bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) return new TextDecoder('utf-8').decode(bytes.subarray(3));
    if (bytes[0] === 0xFF && bytes[1] === 0xFE) return new TextDecoder('utf-16le').decode(bytes.subarray(2));
    if (bytes[0] === 0xFE && bytes[1] === 0xFF) return new TextDecoder('utf-16be').decode(bytes.subarray(2));
    try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch (e) { return new TextDecoder('windows-1252').decode(bytes); }
  }
  function parseCsv(text) {
    let zeilen = String(text).replace(/^﻿/, '').split(/\r?\n/);
    let trenn;
    const erste = zeilen.findIndex((z) => z.trim() !== '');
    if (erste < 0) return [];
    zeilen = zeilen.slice(erste);
    const sep = /^sep=(.)$/.exec(zeilen[0]);
    if (sep) { trenn = sep[1]; zeilen = zeilen.slice(1); }
    else {
      const kopf = zeilen[0], zaehle = (c) => kopf.split(c).length - 1;
      trenn = [';', ',', '\t'].reduce((best, c) => (zaehle(c) > zaehle(best) ? c : best), ';');
    }
    const text2 = zeilen.join('\n');
    const reihen = []; let feld = '', reihe = [], inQ = false;
    for (let i = 0; i < text2.length; i++) {
      const c = text2[i];
      if (inQ) {
        if (c === '"') { if (text2[i + 1] === '"') { feld += '"'; i++; } else inQ = false; }
        else feld += c;
      } else if (c === '"') inQ = true;
      else if (c === trenn) { reihe.push(feld); feld = ''; }
      else if (c === '\n') { reihe.push(feld); reihen.push(reihe); reihe = []; feld = ''; }
      else feld += c;
    }
    reihe.push(feld); reihen.push(reihe);
    const nichtLeer = reihen.filter((r) => r.some((f) => f.trim() !== '') && !/^#TYPE/.test(r[0]));
    if (!nichtLeer.length) return [];
    const kopf = nichtLeer[0].map((h) => h.trim());
    return nichtLeer.slice(1).map((r) => Object.fromEntries(kopf.map((h, i) => [h, (r[i] ?? '').trim()])));
  }
  const ALIAS = {
    name: 'Name', nachname: 'Name', lastname: 'Name', surname: 'Name', vorname: 'Vorname', firstname: 'Vorname', givenname: 'Vorname',
    email: 'Email', 'e-mail': 'Email', mail: 'Email', emailadresse: 'Email', 'e-mail-adresse': 'Email', 'e-mailadresse': 'Email'
  };
  const emailOk = (e) => /^[^@\s;,<>"]+@[^@\s;,<>"]+\.[^@\s;,<>"]{2,}$/.test(e);
  /** Teilnehmerliste lesen. Liefert { teilnehmer, warnungen }. */
  function leseTeilnehmer(bytes, eigeneEmail) {
    const reihen = parseCsv(dekodiere(bytes));
    if (!reihen.length) throw new Error('Die Teilnehmerliste ist leer.');
    const zu = {};
    for (const h of Object.keys(reihen[0])) { const n = ALIAS[h.toLowerCase().replace(/\s/g, '')]; if (n) zu[n] = h; }
    const fehlt = ['Name', 'Vorname', 'Email'].filter((s) => !zu[s]);
    if (fehlt.length) throw new Error(`Spalte(n) ${fehlt.join(', ')} fehlen. Gefunden: ${Object.keys(reihen[0]).join(', ')}`);
    const gesehen = new Set(), teilnehmer = [], warnungen = [];
    reihen.forEach((r, i) => {
      const nr = i + 2, t = { Name: r[zu.Name] || '', Vorname: r[zu.Vorname] || '', Email: r[zu.Email] || '' };
      if (!t.Name && !t.Vorname && !t.Email) return;
      const e = t.Email.toLowerCase();
      if (!emailOk(t.Email)) warnungen.push(`Zeile ${nr}: ungültige E-Mail '${t.Email}' (${t.Vorname} ${t.Name}), übersprungen.`);
      else if (eigeneEmail && e === eigeneEmail.toLowerCase()) warnungen.push(`Zeile ${nr}: '${t.Email}' ist deine eigene Adresse, übersprungen.`);
      else if (gesehen.has(e)) warnungen.push(`Zeile ${nr}: '${t.Email}' kommt doppelt vor, übersprungen.`);
      else { gesehen.add(e); teilnehmer.push(t); }
    });
    if (!teilnehmer.length) throw new Error('Die Teilnehmerliste enthält keine gültigen Einträge.');
    return { teilnehmer, warnungen };
  }
  function vorschauCsv(zeilen) {
    const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    return '﻿' + [SPALTEN.map(q).join(';'), ...zeilen.map((z) => SPALTEN.map((s) => q(z[s])).join(';'))].join('\r\n') + '\r\n';
  }
  function leseVorschau(bytes) {
    return parseCsv(dekodiere(bytes)).map((r) => {
      const z = {};
      for (const s of SPALTEN) { const h = Object.keys(r).find((x) => x.replace(/"/g, '').trim() === s); z[s] = h ? r[h] : ''; }
      return z;
    });
  }

  // ---------- Daten für die PowerShell-Skripte ----------
  const kompakt = (d) => `${d.getFullYear()}${z2(d.getMonth() + 1)}${z2(d.getDate())}`;
  function kalenderAuftrag(k, teilnehmer, jetzt) {
    const zr = zeitraum(k, jetzt);
    if (!zr) throw new Error('Alle Zeiträume der Konfiguration liegen in der Vergangenheit.');
    return {
      Von: kompakt(zr.von), Bis: kompakt(zr.bis), Zeitzone: k.Zeitzone, VorlaeufigGiltAlsBelegt: k.VorlaeufigGiltAlsBelegt,
      ClientId: k.ClientId, TenantId: k.TenantId, Emails: teilnehmer.map((t) => t.Email)
    };
  }
  function sendeAuftrag(k, zeilen, laufId) {
    return {
      LaufId: laufId, Zeitzone: k.Zeitzone, TeamsBesprechung: k.TeamsBesprechung, Kategorie: k.Kategorie || '',
      ErinnerungMinuten: k.ErinnerungMinuten, PufferMinuten: k.PufferMinuten, VorlaeufigGiltAlsBelegt: k.VorlaeufigGiltAlsBelegt,
      ClientId: k.ClientId, TenantId: k.TenantId,
      Termine: zeilen.map((z) => {
        const s = startVon(z);
        return {
          Id: z.Id, Email: z.Email, Vorname: z.Vorname, Name: z.Name,
          Start: `${kompakt(s)}${z2(s.getHours())}${z2(s.getMinutes())}`, Dauer: k.DauerMinuten,
          Betreff: z.Betreff || vorlage(k.Betreff, vorlagenWerte(z, s)), Text: vorlage(k.Text, vorlagenWerte(z, s))
        };
      })
    };
  }

  return {
    MONATE, TAGE, WERKTAGE, VARIABLEN, LAENDER, SPALTEN,
    parseDatum, parseUhr, parseZeit, tagKey, datumDe, uhr, plusTage, plusMin, mitUhr, nurTag,
    ostersonntag, feiertage, unbekannteVariablen, vorlagenWerte, vorlage,
    pruefeKonfiguration, perioden, zeitraum, leseKalender, plane, pruefeZeilen, pruefeSlot, kontext, startVon, zumSenden,
    dekodiere, parseCsv, leseTeilnehmer, vorschauCsv, leseVorschau, kalenderAuftrag, sendeAuftrag
  };
})();

if (typeof module !== 'undefined') module.exports = T2;

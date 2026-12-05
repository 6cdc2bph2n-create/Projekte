/* EA.csv – CSV einlesen, Spalten zuordnen, prüfen (max. 50 Empfänger) */
(function (EA) {
  'use strict';
  const U = EA.util;
  const MAX_ROWS = 50;
  const COLUMNS = ['Vorname', 'Nachname', 'Anrede', 'Email', 'Titel'];
  const ALIASES = {
    vorname: 'Vorname', firstname: 'Vorname', first_name: 'Vorname', givenname: 'Vorname',
    nachname: 'Nachname', name: 'Nachname', lastname: 'Nachname', last_name: 'Nachname', familienname: 'Nachname', surname: 'Nachname',
    anrede: 'Anrede', salutation: 'Anrede', geschlecht: 'Anrede',
    email: 'Email', emailadresse: 'Email', mail: 'Email', emailaddress: 'Email', mailadresse: 'Email',
    titel: 'Titel', title: 'Titel', akademischertitel: 'Titel',
  };
  const keyOf = (h) => String(h || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z_]/g, '');

  /** Bytes → Text: UTF-8 (mit/ohne BOM), sonst Windows-1252 (Excel-Export) */
  function decode(buffer) {
    const bytes = new Uint8Array(buffer);
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^﻿/, '');
    } catch (e) {
      return new TextDecoder('windows-1252').decode(bytes);
    }
  }

  function detectDelimiter(text) {
    const first = (text.split(/\r?\n/).find((l) => l.trim()) || '');
    const counts = [';', ',', '\t', '|'].map((d) => ({ d, n: first.split(d).length - 1 }));
    counts.sort((a, b) => b.n - a.n);
    return counts[0].n > 0 ? counts[0].d : ';';
  }

  /** RFC-4180-Parser mit Quotes, doppelten Quotes und Zeilenumbrüchen in Feldern */
  function parse(text, delimiter) {
    const d = delimiter || detectDelimiter(text);
    const rows = [];
    let row = [], field = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += c;
      } else if (c === '"' && field === '') q = true;
      else if (c === d) { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return { delimiter: d, rows: rows.filter((r) => r.some((v) => String(v).trim() !== '')) };
  }

  /**
   * Ergebnis: { headerError, mapping, records:[{line, data, errors, warnings, valid}], validCount, invalidCount, truncated }
   */
  function analyse(text) {
    const parsed = parse(text);
    if (!parsed.rows.length) return { headerError: 'Die Datei enthält keine Daten.', records: [], validCount: 0, invalidCount: 0 };
    const header = parsed.rows[0].map((h) => h.trim());
    const mapping = {};
    header.forEach((h, i) => { const target = ALIASES[keyOf(h)]; if (target && mapping[target] == null) mapping[target] = i; });
    if (mapping.Email == null) {
      return { headerError: `Spalte „Email“ nicht gefunden. Erwartete Kopfzeile: ${COLUMNS.join(parsed.delimiter)}`, records: [], validCount: 0, invalidCount: 0, header };
    }
    const missingCols = COLUMNS.filter((c) => mapping[c] == null);
    const body = parsed.rows.slice(1);
    const seen = new Map();
    const records = body.map((cells, idx) => {
      const data = {};
      COLUMNS.forEach((c) => { data[c] = mapping[c] != null ? String(cells[mapping[c]] || '').trim() : ''; });
      const errors = [];
      const warnings = [];
      if (!data.Email) errors.push('E-Mail fehlt');
      else if (!U.isEmail(data.Email)) errors.push('E-Mail ungültig');
      if (!data.Nachname && !data.Vorname) errors.push('Name fehlt');
      if (data.Anrede && !/^(frau|herr|divers|fr\.?|hr\.?)$/i.test(data.Anrede)) warnings.push('Anrede unbekannt → neutrale Anrede');
      const k = data.Email.toLowerCase();
      if (k && seen.has(k)) errors.push(`doppelt (Zeile ${seen.get(k)})`);
      else if (k) seen.set(k, idx + 2);
      if (idx >= MAX_ROWS) errors.push(`über Limit von ${MAX_ROWS}`);
      return { line: idx + 2, data, errors, warnings, valid: errors.length === 0 };
    });
    const validCount = records.filter((r) => r.valid).length;
    return {
      header, mapping, missingCols, delimiter: parsed.delimiter, records,
      validCount, invalidCount: records.length - validCount, truncated: body.length > MAX_ROWS,
    };
  }

  function sampleCsv() {
    return '﻿Vorname;Nachname;Anrede;Email;Titel\r\nAnna;Schmidt;Frau;anna.schmidt@example.com;Dr.\r\nJonas;Weber;Herr;jonas.weber@example.com;\r\n';
  }

  EA.csv = { MAX_ROWS, COLUMNS, decode, parse, analyse, detectDelimiter, sampleCsv };
})(window.EA = window.EA || {});

/* EA.ph – Platzhalter {{Name}} in Betreff, Text, Empfängern und URLs ersetzen */
(function (EA) {
  'use strict';
  const U = EA.util;

  /** Katalog für Admin-Chips und README */
  const CATALOG = [
    { key: 'Kundennummer', desc: 'Kundennummer aus Schritt 3' },
    { key: 'Produkt', desc: 'Produkt' },
    { key: 'Datum', desc: 'Datum im Format TT.MM.JJJJ' },
    { key: 'Gespraechspartner', desc: 'Name des Gesprächspartners (Serie: Vor- + Nachname aus CSV)' },
    { key: 'Gespraechspartnertyp', desc: 'Kunde, Partner, EU, Intern …' },
    { key: 'Email', desc: 'E-Mail-Adresse des Empfängers' },
    { key: 'Briefanrede', desc: 'z. B. „Sehr geehrte Frau Dr. Müller“' },
    { key: 'Anrede', desc: 'Frau / Herr (CSV)' },
    { key: 'Titel', desc: 'Titel, z. B. Dr. (CSV)' },
    { key: 'Vorname', desc: 'Vorname (CSV)' },
    { key: 'Nachname', desc: 'Nachname (CSV)' },
    { key: 'Textbaustein', desc: 'Baustein passend zum Gesprächspartnertyp (nur Ansprechpartner-Templates)', html: true },
    { key: 'Name_2', desc: '2. Name (EU-Paar 1); weitere: Name_3, Name_4 …' },
    { key: 'Email_2', desc: '2. E-Mail (EU-Paar 1); weitere: Email_3, Email_4 …' },
    { key: 'EU_Liste', desc: 'Liste aller zusätzlichen EU-Empfänger', html: true },
    { key: 'Vorlage', desc: 'Name des gewählten Templates' },
    { key: 'Heute', desc: 'Heutiges Datum' },
    { key: 'Zeitstempel', desc: 'Datum und Uhrzeit der Erstellung' },
    { key: 'VorgangsID', desc: 'Eindeutige Vorgangsnummer' },
  ];
  const HTML_KEYS = new Set(CATALOG.filter((c) => c.html).map((c) => c.key));
  const TOKEN_RE = /\{\{\s*([A-Za-zÄÖÜäöüß0-9_]+)\s*\}\}/g;

  /** Normalisiert Schlüssel, damit {{E-Mail}} / {{email}} / {{Gesprächspartner}} ebenfalls greifen */
  const norm = (k) => String(k).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9_]/g, '');

  function lookup(ctx) {
    const map = {};
    Object.keys(ctx).forEach((k) => { map[norm(k)] = { key: k, value: ctx[k] }; });
    return map;
  }

  /**
   * mode: 'html'  → Werte werden escaped (außer HTML-Bausteine)
   *       'text'  → Werte roh, HTML-Bausteine als Text
   *       'url'   → Werte URL-kodiert
   * Unbekannte Platzhalter bleiben sichtbar stehen, damit sie auffallen.
   */
  function fill(template, ctx, mode) {
    const map = lookup(ctx || {});
    const missing = [];
    const out = String(template == null ? '' : template).replace(TOKEN_RE, (all, name) => {
      const hit = map[norm(name)];
      if (!hit) { missing.push(name); return all; }
      let v = hit.value == null ? '' : String(hit.value);
      if (mode === 'url') return encodeURIComponent(HTML_KEYS.has(hit.key) ? U.htmlToText(v) : v);
      if (mode === 'text') return HTML_KEYS.has(hit.key) ? U.htmlToText(v) : v;
      return HTML_KEYS.has(hit.key) ? v : U.escapeHtml(v);
    });
    fill.lastMissing = missing;
    return out;
  }

  function tokens(str) {
    const found = [];
    String(str || '').replace(TOKEN_RE, (_, n) => { found.push(n); return _; });
    return found;
  }

  /** „Sehr geehrte Frau Dr. Müller“ */
  function briefanrede(p) {
    const anrede = String(p.anrede || '').trim().toLowerCase();
    const titel = String(p.titel || '').trim();
    const nach = String(p.nachname || '').trim();
    const vor = String(p.vorname || '').trim();
    const t = titel ? titel + ' ' : '';
    if (/^(frau|fr\.?|ms\.?|mrs\.?)$/.test(anrede) && nach) return `Sehr geehrte Frau ${t}${nach}`;
    if (/^(herr|hr\.?|mr\.?)$/.test(anrede) && nach) return `Sehr geehrter Herr ${t}${nach}`;
    const full = [titel, vor, nach].filter(Boolean).join(' ');
    return full ? `Guten Tag ${full}` : 'Guten Tag';
  }

  /** Name aus Freitext grob in Vor-/Nachname teilen (Einzelmodus) */
  function splitName(full) {
    const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
    const titles = [];
    while (parts.length > 1 && /^(dr\.?|prof\.?|dipl\.?-?\w*\.?|mag\.?|ing\.?)$/i.test(parts[0])) titles.push(parts.shift());
    return { titel: titles.join(' '), vorname: parts.slice(0, -1).join(' '), nachname: parts.slice(-1)[0] || '' };
  }

  /**
   * Kontext für einen Empfänger aufbauen.
   * v: Vorgang (EA.state.v), tpl: Template, row: optionale CSV-Zeile
   */
  function buildContext(v, tpl, row) {
    const f = v.fields;
    const typ = f.typ || '';
    const pairs = (typ === 'EU' ? v.euPairs : []).filter((p) => p.name || p.email);
    const ctx = {
      Kundennummer: f.kundennummer || '',
      Produkt: f.produkt || '',
      Datum: U.isoToDe(f.datumIso),
      Gespraechspartnertyp: typ,
      Vorlage: tpl ? tpl.name : '',
      Heute: U.isoToDe(U.todayIso()),
      Zeitstempel: U.stamp(),
      VorgangsID: v.id,
    };
    if (row) {
      ctx.Vorname = row.Vorname || '';
      ctx.Nachname = row.Nachname || '';
      ctx.Anrede = row.Anrede || '';
      ctx.Titel = row.Titel || '';
      ctx.Email = row.Email || '';
      ctx.Gespraechspartner = [row.Titel, row.Vorname, row.Nachname].filter(Boolean).join(' ');
      ctx.Briefanrede = briefanrede({ anrede: row.Anrede, titel: row.Titel, vorname: row.Vorname, nachname: row.Nachname });
    } else {
      const sp = splitName(f.gespraechspartner);
      ctx.Vorname = sp.vorname;
      ctx.Nachname = sp.nachname;
      ctx.Titel = sp.titel;
      ctx.Anrede = f.anrede || '';
      ctx.Email = f.email || '';
      ctx.Gespraechspartner = f.gespraechspartner || '';
      ctx.Briefanrede = briefanrede({ anrede: f.anrede, titel: sp.titel, vorname: sp.vorname, nachname: sp.nachname });
    }
    // Textbaustein nur bei Ansprechpartner-Templates
    let block = '';
    if (tpl && tpl.category === 'ansprechpartner' && tpl.textBlocks) block = tpl.textBlocks[typ] || '';
    ctx.Textbaustein = block;
    // EU-Paare: Name_2/Email_2 … (Paar 1 = Index 2, weil der Hauptkontakt „1“ ist)
    for (let i = 0; i < Math.max(pairs.length, 1); i++) {
      ctx['Name_' + (i + 2)] = pairs[i] ? pairs[i].name : '';
      ctx['Email_' + (i + 2)] = pairs[i] ? pairs[i].email : '';
    }
    ctx.EU_Liste = pairs.length
      ? '<ul>' + pairs.map((p) => `<li>${U.escapeHtml(p.name)}${p.email ? ' &lt;' + U.escapeHtml(p.email) + '&gt;' : ''}</li>`).join('') + '</ul>'
      : '';
    // Textbausteine dürfen selbst Platzhalter enthalten
    if (block) ctx.Textbaustein = fill(block, Object.assign({}, ctx, { Textbaustein: '' }), 'html');
    return ctx;
  }

  EA.ph = { CATALOG, fill, tokens, briefanrede, splitName, buildContext };
})(window.EA = window.EA || {});

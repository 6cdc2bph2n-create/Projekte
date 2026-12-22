// Tools: Tabellen aus PDF als Excel-Datei, Word-Dokument als PDF
(function () {
  'use strict';
  const A = window.Arbeitsplatz, C = window.PdfCore, K = window.ToolKit;
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const { $, esc, fmtSize, baseName } = A;
  const pages = (n) => n + (n === 1 ? ' Seite' : ' Seiten');
  const goRow = (label) => `<div class="actions"><button class="btn" type="button" id="go">${esc(label)}</button><p class="status" id="status" role="status" aria-live="polite"></p></div><div id="result"></div>`;
  async function run(btn, status, fn) {
    try { await A.busy(btn, status, fn); status.textContent = ''; } catch (e) { A.showError(status, e); }
  }

  // =====================================================================
  // XLSX schreiben
  // =====================================================================
  const colName = (i) => { let s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };
  const xmlEsc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const sheetName = (n, used) => {
    let base = n.replace(/[\[\]\*\?\/\\:]/g, ' ').trim().slice(0, 28) || 'Tabelle', name = base, i = 2;
    while (used.has(name.toLowerCase())) name = base.slice(0, 26) + ' ' + i++;
    used.add(name.toLowerCase());
    return name;
  };

  async function buildXlsx(sheets) {
    const z = new JSZip(), used = new Set(), names = sheets.map((s) => sheetName(s.name, used));
    z.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    z.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n, i) => `<sheet name="${xmlEsc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
    z.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    z.file('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="right"/></xf></cellXfs></styleSheet>');
    sheets.forEach((sh, si) => {
      const widths = [];
      const rows = sh.rows.map((row, ri) => {
        const cells = row.map((v, ci) => {
          if (v == null || v === '') return '';
          const ref = colName(ci) + (ri + 1);
          widths[ci] = Math.max(widths[ci] || 0, String(v.n != null ? v.raw : v).length);
          if (typeof v === 'object') return `<c r="${ref}" s="2"><v>${v.n}</v></c>`;
          return `<c r="${ref}" t="inlineStr"${ri === 0 && sh.header ? ' s="1"' : ''}><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
        }).join('');
        return `<row r="${ri + 1}">${cells}</row>`;
      }).join('');
      z.file(`xl/worksheets/sheet${si + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${sh.header ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : ''}<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(60, Math.max(8, w + 2))}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData></worksheet>`);
    });
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', compression: 'DEFLATE' });
  }

  // =====================================================================
  // Tabellen erkennen
  // =====================================================================
  // Zahl im deutschen oder englischen Format; sonst null. Führende Nullen (Postleitzahl, Artikelnummer) bleiben Text.
  function asNumber(t) {
    const s = t.replace(/\s/g, '');
    if (!/^[-+−]?\d[\d.,']*$/.test(s) || /^0\d/.test(s.replace(/^[-+−]/, ''))) return null;
    const neg = /^[-−]/.test(s);
    let body = s.replace(/^[-+−]/, '');
    const lastC = body.lastIndexOf(','), lastD = body.lastIndexOf('.');
    let v;
    if (lastC > -1 && lastD > -1) v = lastC > lastD ? body.replace(/\./g, '').replace(',', '.') : body.replace(/,/g, '');
    else if (lastC > -1) v = /^\d{1,3}(,\d{3})+$/.test(body) ? body.replace(/,/g, '') : body.replace(',', '.');
    else if (lastD > -1) v = /^\d{1,3}(\.\d{3})+$/.test(body) ? body.replace(/\./g, '') : body;
    else v = body;
    if (!/^\d+(\.\d+)?$/.test(v)) return null;
    return { n: (neg ? '-' : '') + v, raw: t };
  }

  // Zeilen einer Seite: je Zeile die Zellen (benachbarte Textstücke ohne größere Lücke werden zu einer Zelle)
  async function pageRows(page) {
    const tc = await page.getTextContent();
    const rows = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue;
      const h = Math.abs(it.transform[3]) || Math.abs(it.height) || 10, y = it.transform[5];
      let row = rows.find((r) => Math.abs(r.y - y) < Math.max(2, h * 0.35));
      if (!row) rows.push(row = { y, h, parts: [] });
      row.parts.push({ x: it.transform[4], w: it.width, s: it.str.replace(/\s+$/, ''), h });
    }
    rows.sort((a, b) => b.y - a.y);
    return rows.map((r) => {
      r.parts.sort((a, b) => a.x - b.x);
      const cells = [];
      for (const p of r.parts) {
        const last = cells[cells.length - 1];
        const gap = last ? p.x - last.end : 0;
        if (last && gap < p.h * 0.55) { last.s += (gap > p.h * 0.12 ? ' ' : '') + p.s; last.end = p.x + p.w; }
        else cells.push({ x: p.x, end: p.x + p.w, s: p.s });
      }
      // Aufzählungszeichen und Nummern vor einem Text sind keine Spalte
      if (cells.length > 1 && /^(?:[•·▪◦●○■□\-–*\uF000-\uF0FF]|\(?\d{1,3}[.)]|[a-z][.)])$/.test(cells[0].s.trim())) cells.splice(0, cells.length, { x: cells[0].x, end: cells[cells.length - 1].end, s: cells.map((c) => c.s).join(' ') });
      return { y: r.y, h: r.h, cells };
    });
  }

  // Gruppiert aufeinanderfolgende Zeilen mit mindestens zwei Zellen zu Tabellen
  function findTables(rows) {
    const tables = [];
    let cur = null;
    for (const r of rows) {
      const multi = r.cells.length >= 2;
      if (multi) {
        if (cur && cur.last.y - r.y > r.h * 3.2) { tables.push(cur); cur = null; }
        if (!cur) cur = { rows: [], last: r };
        cur.rows.push(r); cur.last = r;
      } else if (cur && cur.last.y - r.y > r.h * 2.2) { tables.push(cur); cur = null; }
    }
    if (cur) tables.push(cur);
    return tables.filter((t) => t.rows.length >= 2);
  }

  function gridFor(table, numbers) {
    // Spalten: Anfangs- oder Endkanten der Zellen, die in mehreren Zeilen übereinstimmen
    const tol = 6, cols = [];
    const starts = table.rows.flatMap((r) => r.cells.map((c) => c.x)).sort((a, b) => a - b);
    for (const x of starts) {
      const c = cols[cols.length - 1];
      if (c && x - c.max <= tol) { c.max = x; c.n++; c.sum += x; } else cols.push({ min: x, max: x, n: 1, sum: x });
    }
    const centers = cols.map((c) => c.sum / c.n);
    const rows = table.rows.map((r) => {
      const out = Array(centers.length).fill('');
      for (const c of r.cells) {
        let best = 0;
        for (let i = 0; i < centers.length; i++) if (centers[i] <= c.x + tol) best = i;
        const text = c.s.trim();
        out[best] = out[best] ? out[best] + ' ' + text : text;
      }
      return out.map((t, i) => (numbers && i >= 0 && t ? asNumber(t) || t : t));
    });
    // Leere Spalten entfernen
    const keep = centers.map((_, i) => rows.some((r) => r[i] !== ''));
    return rows.map((r) => r.filter((_, i) => keep[i]));
  }

  const XLSX_TOOL = { id: 'pdf-zu-excel', group: 'Text und Tabellen auslesen', label: 'Tabellen aus PDF in Excel', blurb: 'Tabellen einer PDF erkennen und als Excel-Arbeitsmappe ausgeben.', keywords: 'xlsx tabelle tabellen rechnung liste kalkulation csv zellen spalten', render: renderXlsx };
  const xs = { file: null, bytes: null, count: 0, error: null, numbers: true, oneSheet: false };

  async function loadXlsx(file) {
    Object.assign(xs, { file, bytes: null, count: 0, error: null });
    renderXlsx();
    try { const { bytes } = await C.openPlain(file); xs.bytes = bytes; xs.count = await C.pageCount(bytes); }
    catch (e) { xs.error = e instanceof C.PasswordNeeded ? 'Die Datei ist mit einem Passwort geschützt. Bitte zuerst unter „PDF entsperren“ öffnen.' : A.errorText(e); }
    if (xs.file === file && A.isCurrent(XLSX_TOOL.id)) renderXlsx();
  }

  function renderXlsx() {
    A.dropUrls();
    const s = xs, v = A.view;
    if (!s.file) {
      v.innerHTML = A.head(XLSX_TOOL) + A.dropzone('drop', { label: 'PDF auswählen' }) +
        '<p class="fineprint">Erkannt werden Tabellen mit Text in Spalten, wie Rechnungen, Listen und Auswertungen. Gescannte Seiten müssen zuerst per Texterkennung gelesen werden. Das Ergebnis bitte kurz prüfen, bei verschachtelten Tabellen kann es abweichen.</p>';
      A.bindDrop($('#drop'), (f) => loadXlsx(f[0]));
      return;
    }
    const loading = !s.bytes && !s.error;
    v.innerHTML = A.head(XLSX_TOOL) + A.fileCard(s.file, s.count ? ` · <span class="num">${pages(s.count)}</span>` : '') + (s.error
      ? `<p class="status is-error">${esc(s.error)}</p>`
      : loading ? '<p class="status">Datei wird gelesen …</p>' : `
        <div class="checks"><label class="check"><input type="checkbox" id="numbers"${s.numbers ? ' checked' : ''}><span>Zahlen als Zahlen speichern (Komma als Dezimalzeichen)</span></label></div>
        <div class="checks"><label class="check"><input type="checkbox" id="one"${s.oneSheet ? ' checked' : ''}><span>Alle Tabellen auf ein Blatt, untereinander</span></label></div>
        ${goRow('In Excel umwandeln')}`);
    $('[data-act="reset"]').addEventListener('click', () => { Object.assign(s, { file: null, bytes: null, error: null }); renderXlsx(); });
    if (loading || s.error) return;
    $('#numbers').addEventListener('change', (e) => { s.numbers = e.target.checked; });
    $('#one').addEventListener('change', (e) => { s.oneSheet = e.target.checked; });
    $('#go').addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
      const pdf = await C.openPreview(s.bytes);
      const sheets = [];
      let chars = 0;
      for (let p = 1; p <= pdf.numPages; p++) {
        progress(`Seite ${p} von ${pdf.numPages}`);
        if (p % 4 === 0) await C.nextFrame();
        const page = await pdf.getPage(p), rows = await pageRows(page);
        chars += rows.reduce((n, r) => n + r.cells.length, 0);
        findTables(rows).forEach((t, i, all) => sheets.push({ name: `Seite ${p}` + (all.length > 1 ? ' Tabelle ' + (i + 1) : ''), rows: gridFor(t, s.numbers), header: true, page: p }));
        page.cleanup();
      }
      try { pdf.loadingTask?.destroy?.(); } catch { /* schon geschlossen */ }
      if (!chars) throw new Error('In dieser PDF liegt kein auslesbarer Text. Bei einem Scan hilft zuerst „Text aus PDF“ mit Texterkennung.');
      if (!sheets.length) throw new Error('Es wurde keine Tabelle erkannt. Tabellen brauchen mindestens zwei Zeilen mit Text in mehreren Spalten.');
      let out = sheets;
      if (s.oneSheet) {
        const all = [];
        sheets.forEach((t, i) => { if (i) all.push([]); all.push(...t.rows); });
        out = [{ name: 'Tabellen', rows: all, header: false }];
      }
      progress('Excel-Datei wird geschrieben');
      const blob = await buildXlsx(out);
      A.dropUrls();
      const cells = sheets.reduce((n, t) => n + t.rows.reduce((m, r) => m + r.filter((c) => c !== '').length, 0), 0);
      $('#result').innerHTML = A.receipt({
        rows: [['Tabellen', String(sheets.length)], ['Zeilen', sheets.reduce((n, t) => n + t.rows.length, 0).toLocaleString('de-DE')], ['Zellen', cells.toLocaleString('de-DE')], ['Blätter', String(out.length)]],
        href: A.blobUrl(blob), fileName: baseName(s.file.name) + '.xlsx',
        note: 'Die erste Zeile jeder Tabelle gilt als Kopfzeile. Bitte Spalten und Zahlen kurz gegenlesen.',
      });
      $('#result').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }));
  }
  A.register('tools', XLSX_TOOL);

  // =====================================================================
  // Word zu PDF
  // =====================================================================
  const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const wAll = (el, name) => [...el.getElementsByTagNameNS(W_NS, name)];
  const wKids = (el, name) => [...el.children].filter((c) => c.localName === name && c.namespaceURI === W_NS);
  const wKid = (el, name) => wKids(el, name)[0] || null;
  const wAttr = (el, name) => (el ? el.getAttributeNS(W_NS, name) || el.getAttribute('w:' + name) : null);

  async function parseDocx(file) {
    let z;
    try { z = await JSZip.loadAsync(await file.arrayBuffer()); } catch { throw new Error('Die Datei ist kein gültiges Word-Dokument (.docx).'); }
    const docFile = z.file('word/document.xml');
    if (!docFile) throw new Error('Die Datei ist kein gültiges Word-Dokument (.docx).');
    const parse = (t) => new DOMParser().parseFromString(t, 'application/xml');
    const doc = parse(await docFile.async('string'));
    if (doc.getElementsByTagName('parsererror').length) throw new Error('Das Dokument lässt sich nicht lesen.');
    const stylesXml = z.file('word/styles.xml') ? parse(await z.file('word/styles.xml').async('string')) : null;
    const numXml = z.file('word/numbering.xml') ? parse(await z.file('word/numbering.xml').async('string')) : null;

    const styleName = {}, styleNum = {};
    if (stylesXml) wAll(stylesXml, 'style').forEach((st) => {
      const id = wAttr(st, 'styleId');
      styleName[id] = (wAttr(wKid(st, 'name'), 'val') || '').toLowerCase();
      const np = wKid(st, 'pPr') && wKid(wKid(st, 'pPr'), 'numPr');
      if (np && wKid(np, 'numId')) styleNum[id] = wAttr(wKid(np, 'numId'), 'val');
    });
    const headingLevel = (styleId) => {
      const n = styleName[styleId] || (styleId || '').toLowerCase();
      if (n === 'title' || n === 'titel') return 1;
      const m = n.match(/^(?:heading|überschrift)\s*(\d)/);
      return m ? Math.min(3, +m[1]) : 0;
    };
    // numId -> 'decimal' oder 'bullet'
    const numKind = {};
    if (numXml) {
      const abs = {};
      wAll(numXml, 'abstractNum').forEach((a) => { const l = wKids(a, 'lvl')[0]; abs[wAttr(a, 'abstractNumId')] = wAttr(wKid(l || a, 'numFmt'), 'val') || 'bullet'; });
      wAll(numXml, 'num').forEach((n) => { numKind[wAttr(n, 'numId')] = abs[wAttr(wKid(n, 'abstractNumId'), 'val')] || 'bullet'; });
    }

    const runs = (p) => {
      const out = [];
      const walk = (node) => {
        for (const c of node.children) {
          if (c.namespaceURI !== W_NS) continue;
          if (c.localName === 'r') {
            const rp = wKid(c, 'rPr'), on = (n) => { const e = rp && wKid(rp, n); return !!e && !['0', 'false', 'none'].includes(wAttr(e, 'val') || ''); };
            const bold = on('b'), italic = on('i');
            for (const t of c.children) {
              if (t.namespaceURI !== W_NS) continue;
              if (t.localName === 't') out.push({ s: t.textContent, bold, italic });
              else if (t.localName === 'tab') out.push({ s: '    ', bold, italic });
              else if (t.localName === 'br') out.push({ br: wAttr(t, 'type') === 'page' ? 'page' : 'line' });
              else if (t.localName === 'drawing' || t.localName === 'pict') out.push({ image: true });
            }
          } else if (['hyperlink', 'smartTag', 'sdt', 'sdtContent', 'ins'].includes(c.localName)) walk(c);
        }
      };
      walk(p);
      return out;
    };

    const blocks = [];
    let images = 0;
    const para = (p) => {
      const ppr = wKid(p, 'pPr');
      const style = wAttr(ppr && wKid(ppr, 'pStyle'), 'val');
      const numPr = ppr && wKid(ppr, 'numPr');
      const numId = (numPr && wAttr(wKid(numPr, 'numId'), 'val')) || styleNum[style];
      const jc = wAttr(ppr && wKid(ppr, 'jc'), 'val');
      const rs = runs(p);
      images += rs.filter((r) => r.image).length;
      const kind = numId && numId !== '0' ? (numKind[numId] === 'bullet' || !numKind[numId] ? 'bullet' : 'number') : null;
      const lvl = numPr ? +(wAttr(wKid(numPr, 'ilvl'), 'val') || 0) : 0;
      return { type: 'p', runs: rs.filter((r) => !r.image), level: headingLevel(style), list: kind, indent: lvl, align: jc === 'center' ? 'c' : jc === 'right' || jc === 'end' ? 'r' : 'l', pageBreakBefore: !!(ppr && wKid(ppr, 'pageBreakBefore')) };
    };
    const body = doc.getElementsByTagNameNS(W_NS, 'body')[0];
    if (!body) throw new Error('Das Dokument ist leer.');
    for (const el of body.children) {
      if (el.namespaceURI !== W_NS) continue;
      if (el.localName === 'p') blocks.push(para(el));
      else if (el.localName === 'tbl') {
        const rows = wKids(el, 'tr').map((tr) => wKids(tr, 'tc').map((tc) => wKids(tc, 'p').map(para)));
        blocks.push({ type: 'table', rows });
      }
    }
    return { blocks, images };
  }

  async function docxToPdf(parsed) {
    const out = await PDFDocument.create();
    const F = { r: await out.embedFont(StandardFonts.Helvetica), b: await out.embedFont(StandardFonts.HelveticaBold), i: await out.embedFont(StandardFonts.HelveticaOblique), bi: await out.embedFont(StandardFonts.HelveticaBoldOblique) };
    const PW = 595.28, PH = 841.89, M = 70.9, W = PW - 2 * M;
    let page = null, y = 0, unsupported = 0;
    const newPage = () => { page = out.addPage([PW, PH]); y = PH - M; };
    const need = (h) => { if (!page || y - h < M) newPage(); };
    const fontOf = (r, forceBold) => F[(r.bold || forceBold ? 'b' : '') + (r.italic ? 'i' : '') || 'r'] || F.r;
    const clean = (f, t) => [...t.replace(/\u00A0/g, ' ').replace(/[\u2010\u2011]/g, '-').replace(/[\u2018\u2019]/g, '\u2019')].map((ch) => { try { f.encodeText(ch); return ch; } catch { unsupported++; return '?'; } }).join('');

    // Absatz in Zeilen umbrechen. Rückgabe: Zeilen aus Wortstücken [{t, f}]
    function wrap(runs, size, width, bold) {
      const lines = [[]];
      let x = 0;
      const push = (t, f) => { const w = f.widthOfTextAtSize(t, size); if (x + w > width && lines[lines.length - 1].length && t.trim()) { lines.push([]); x = 0; t = t.replace(/^\s+/, ''); } const cur = lines[lines.length - 1]; if (t) { cur.push({ t, f, w: f.widthOfTextAtSize(t, size) }); x += f.widthOfTextAtSize(t, size); } };
      for (const r of runs) {
        if (r.br === 'line') { lines.push([]); x = 0; continue; }
        if (r.br) continue;
        const f = fontOf(r, bold);
        for (const tok of clean(f, r.s).split(/(\s+)/)) {
          if (!tok) continue;
          if (f.widthOfTextAtSize(tok, size) > width) { let part = ''; for (const ch of tok) { if (f.widthOfTextAtSize(part + ch, size) > width - x) { push(part, f); lines.push([]); x = 0; part = ''; } part += ch; } push(part, f); }
          else push(tok, f);
        }
      }
      return lines;
    }
    const lineWidth = (l) => l.reduce((n, p) => n + p.w, 0);
    const drawLine = (l, x0, yy, size, align, width, color = rgb(0.1, 0.1, 0.1)) => {
      let x = x0 + (align === 'c' ? (width - lineWidth(l)) / 2 : align === 'r' ? width - lineWidth(l) : 0);
      for (const p of l) { page.drawText(p.t, { x, y: yy, size, font: p.f, color }); x += p.w; }
    };

    function drawPara(p, { x0 = M, width = W, size = 11, quiet = false } = {}) {
      const text = p.runs.map((r) => r.s || '').join('');
      const hs = { 1: 20, 2: 15, 3: 12.5 }[p.level];
      const sz = hs || size, bold = !!hs, lead = sz * 1.32;
      if (p.pageBreakBefore && !quiet) newPage();
      const brk = p.runs.some((r) => r.br === 'page');
      let indent = 0, label = null;
      if (p.list) { indent = 18 + p.indent * 18; label = p.list === 'bullet' ? '•' : null; }
      const lines = wrap(p.runs, sz, width - indent, bold);
      if (!text.trim() && !brk) { need(lead); y -= lead * 0.8; return; }
      if (hs) { need(lead * 3); y -= sz * 0.55; }
      need(lead);
      let first = true;
      if (p.list === 'number') { p.__n = (drawPara.counter = (drawPara.counter || 0) + 1); label = p.__n + '.'; } else drawPara.counter = 0;
      for (const l of lines) {
        need(lead); y -= lead;
        if (first && label) page.drawText(label, { x: x0 + indent - 14, y, size: sz, font: F.r, color: rgb(0.1, 0.1, 0.1) });
        drawLine(l, x0 + indent, y, sz, p.align, width - indent);
        first = false;
      }
      y -= hs ? sz * 0.35 : size * 0.55;
      if (brk) newPage();
    }

    function drawTable(t) {
      const cols = Math.max(1, ...t.rows.map((r) => r.length));
      const cw = W / cols, size = 9.5, pad = 4, lead = size * 1.3;
      for (const row of t.rows) {
        const cells = Array.from({ length: cols }, (_, i) => (row[i] || []).map((p) => wrap(p.runs, size, cw - 2 * pad, false)).flat());
        const h = Math.max(1, ...cells.map((c) => c.length)) * lead + 2 * pad;
        need(Math.min(h, PH - 2 * M));
        const top = y;
        cells.forEach((lines, i) => {
          page.drawRectangle({ x: M + i * cw, y: top - h, width: cw, height: h, borderColor: rgb(0.6, 0.6, 0.6), borderWidth: 0.6 });
          lines.forEach((l, k) => drawLine(l, M + i * cw + pad, top - pad - (k + 1) * lead + 3, size, 'l', cw - 2 * pad));
        });
        y = top - h;
      }
      y -= 10;
    }

    newPage();
    for (const b of parsed.blocks) {
      if (b.type === 'p') drawPara(b); else drawTable(b);
    }
    return { data: await out.save({ useObjectStreams: true }), pages: out.getPageCount(), unsupported };
  }

  const WS = { file: null, parsed: null, error: null };
  const WORD_TOOL = { id: 'word-zu-pdf', group: 'Bilder und PDF', label: 'Word zu PDF', blurb: 'Einfache Word-Dokumente (.docx) mit Überschriften, Listen und Tabellen als PDF speichern.', keywords: 'docx umwandeln konvertieren dokument pdf erstellen brief', render: renderWord };

  async function loadWord(file) {
    Object.assign(WS, { file, parsed: null, error: null });
    renderWord();
    try { WS.parsed = await parseDocx(file); } catch (e) { WS.error = e.message; }
    if (WS.file === file && A.isCurrent(WORD_TOOL.id)) renderWord();
  }

  function renderWord() {
    A.dropUrls();
    const s = WS, v = A.view;
    if (!s.file) {
      v.innerHTML = A.head(WORD_TOOL) + A.dropzone('drop', { label: 'Word-Datei auswählen', hint: '.docx · oder hierher ziehen', accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document' }) +
        '<p class="fineprint">Übernommen werden Text mit fett und kursiv, Überschriften, Aufzählungen und einfache Tabellen. Bilder, Kopf- und Fußzeilen, Schriftarten und das genaue Layout fehlen. Für originalgetreue PDFs bitte in Word „Speichern unter“ wählen.</p>';
      A.bindDrop($('#drop'), (f) => loadWord(f[0]), (f) => /\.docx$/i.test(f.name), 'Bitte eine Word-Datei (.docx) ablegen.');
      return;
    }
    const loading = !s.parsed && !s.error;
    v.innerHTML = A.head(WORD_TOOL) + A.fileCard(s.file) + (s.error ? `<p class="status is-error">${esc(s.error)}</p>` : loading ? '<p class="status">Datei wird gelesen …</p>' : goRow('PDF erstellen'));
    $('[data-act="reset"]').addEventListener('click', () => { Object.assign(s, { file: null, parsed: null, error: null }); renderWord(); });
    if (loading || s.error) return;
    $('#go').addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
      progress('PDF wird gebaut');
      const r = await docxToPdf(s.parsed);
      A.dropUrls();
      const notes = [];
      if (s.parsed.images) notes.push(s.parsed.images + (s.parsed.images === 1 ? ' Bild wurde' : ' Bilder wurden') + ' nicht übernommen.');
      if (r.unsupported) notes.push(r.unsupported + ' Zeichen außerhalb des westlichen Zeichensatzes wurden durch „?“ ersetzt.');
      $('#result').innerHTML = A.receipt({
        rows: [['Seiten', String(r.pages)], ['Ergebnisgröße', fmtSize(r.data.length)]],
        href: A.blobUrl(r.data, 'application/pdf'), fileName: baseName(s.file.name.replace(/\.docx$/i, '')) + '.pdf', note: notes.join(' '),
      });
    }));
  }
  A.register('tools', WORD_TOOL);
})();

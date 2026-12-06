// Text-Kern: Text aus PDF und Bildern lesen, in Überschriften, Absätze und Listen gliedern, als .docx schreiben.
(function () {
  'use strict';
  const C = window.PdfCore;

  // ---------- Bausteine aus der gebauten Datei oder aus vendor/ ----------
  function assetEl(name) { return document.getElementById('asset:' + name); }
  async function assetText(name) {
    const el = assetEl(name);
    if (el) return el.textContent;
    const r = await fetch('./vendor/' + name);
    if (!r.ok) throw new Error('Baustein ' + name + ' fehlt');
    return r.text();
  }
  async function assetBytes(name) {
    const el = assetEl(name);
    if (el) {
      const bin = atob(el.textContent.trim());
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    const r = await fetch('./vendor/' + name);
    if (!r.ok) throw new Error('Baustein ' + name + ' fehlt');
    return new Uint8Array(await r.arrayBuffer());
  }

  // ---------- Texterkennung (Tesseract) ----------
  // Der Worker bekommt Kern und Worker-Code in einer Datei, weil ein Worker aus file:// keine weiteren Skripte nachladen darf.
  let workerUrl = null;
  const langCache = {};
  async function createOcr(langs, onProgress) {
    if (!workerUrl) {
      const [core, worker] = await Promise.all([assetText('tesseract-core-simd-lstm.wasm.js'), assetText('tesseract-worker.min.js')]);
      workerUrl = URL.createObjectURL(new Blob([core, ';\n', worker], { type: 'text/javascript' }));
    }
    const data = [];
    for (const code of langs) {
      langCache[code] ??= await assetBytes(code + '.traineddata.gz');
      // Tesseract übernimmt die Daten per Transfer; eine Kopie hält den Zwischenspeicher gültig
      data.push({ code, data: langCache[code].slice() });
    }
    return Tesseract.createWorker(data, 1, {
      workerPath: workerUrl,
      workerBlobURL: false,
      corePath: 'eingebettet.js',
      cacheMethod: 'none',
      logger: (m) => { if (m.status === 'recognizing text') onProgress?.(m.progress); },
    });
  }

  // Liefert { lines, confidence, width, height } in Bildkoordinaten
  async function ocrImage(worker, source) {
    const r = await worker.recognize(source, {}, { blocks: true, text: false });
    const lines = [];
    for (const block of r.data.blocks || []) {
      for (const para of block.paragraphs || []) {
        let first = true;
        for (const line of para.lines || []) {
          const text = (line.text || '').replace(/\s+/g, ' ').trim();
          if (!text || (line.confidence != null && line.confidence < 20 && text.length < 4)) continue;
          // Schriftgröße als Abstand Oberkante bis Grundlinie: unabhängig von Unterlängen wie g, p, q
          const bl = line.baseline && line.baseline.has_baseline !== false ? (line.baseline.y0 + line.baseline.y1) / 2 : null;
          const base = bl && bl > line.bbox.y0 ? bl : line.bbox.y1;
          const h = Math.max(1, base - line.bbox.y0);
          lines.push({ text, size: h, x0: line.bbox.x0, x1: line.bbox.x1, top: base, bold: false, paraStart: first });
          first = false;
        }
      }
    }
    return { lines, confidence: r.data.confidence };
  }

  async function imageToCanvas(file) {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    // Kleine Bilder hochskalieren hilft der Erkennung, sehr große verkleinern spart Zeit
    const long = Math.max(bmp.width, bmp.height);
    const scale = long < 1200 ? 1200 / long : long > 4000 ? 4000 / long : 1;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    return c;
  }

  // ---------- Text aus PDF ----------
  async function pdfLines(page) {
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    // Schriftnamen verraten fett gesetzten Text. Dafür müssen die Schriften geladen sein.
    const boldFonts = new Set();
    try {
      await page.getOperatorList();
      for (const name of new Set(tc.items.map((i) => i.fontName).filter(Boolean))) {
        const f = page.commonObjs.has(name) ? page.commonObjs.get(name) : null;
        if (f && (f.bold || f.black || /bold|black|heavy|semibold|demi/i.test(f.name || ''))) boldFonts.add(name);
      }
    } catch { /* ohne Fettinfo weiter */ }

    const lines = [];
    let cur = null;
    const flush = () => {
      if (!cur) return;
      const text = cur.text.replace(/\s+/g, ' ').trim();
      if (text) {
        const weights = cur.sizes.reduce((a, [, n]) => a + n, 0) || 1;
        const size = cur.sizes.reduce((a, [s, n]) => a + s * n, 0) / weights;
        lines.push({ text, size, x0: cur.x0, x1: cur.x1, top: vp.height - cur.y, bold: cur.boldChars > cur.chars * 0.6, pageH: vp.height });
      }
      cur = null;
    };
    for (const it of tc.items) {
      if (it.str === undefined) continue;
      const t = it.transform;
      const size = Math.hypot(t[2], t[3]) || it.height || 10;
      const x = t[4], y = t[5];
      if (it.str.trim()) {
        if (cur && (Math.abs(y - cur.y) > Math.max(cur.size, size) * 0.5 || x < cur.x1 - Math.max(cur.size, size) * 2)) flush();
        if (!cur) cur = { text: '', y, x0: x, x1: x, size, sizes: [], chars: 0, boldChars: 0 };
        const gap = x - cur.x1;
        if (cur.text && gap > size * 0.15 && !/\s$/.test(cur.text) && !/^\s/.test(it.str)) cur.text += ' ';
        cur.text += it.str;
        cur.x0 = Math.min(cur.x0, x);
        cur.x1 = Math.max(cur.x1, x + (it.width || 0));
        const n = it.str.trim().length;
        cur.sizes.push([size, n]);
        cur.chars += n;
        if (boldFonts.has(it.fontName)) cur.boldChars += n;
      } else if (cur && it.str && !/\s$/.test(cur.text)) {
        cur.text += ' ';
      }
      if (it.hasEOL) flush();
    }
    flush();
    page.cleanup();
    return { lines, height: vp.height, width: vp.width };
  }

  // Wiederkehrende Kopf- und Fußzeilen sowie Seitenzahlen entfernen
  function dropRunningLines(pages) {
    const zone = (l, h) => l.top < h * 0.08 || l.top > h * 0.92;
    const key = (t) => t.toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
    const pageNo = /^(seite|page|s\.)?\s*[-–(]?\s*\d{1,4}\s*[-–)]?\s*((von|of|\/)\s*\d{1,4})?$/i;
    const counts = new Map();
    pages.forEach((p) => {
      const seen = new Set();
      p.lines.forEach((l) => { if (zone(l, p.height)) seen.add(key(l.text)); });
      seen.forEach((k) => counts.set(k, (counts.get(k) || 0) + 1));
    });
    const limit = Math.max(3, Math.ceil(pages.length * 0.6));
    let removed = 0;
    pages.forEach((p) => {
      const before = p.lines.length;
      p.lines = p.lines.filter((l) => !(zone(l, p.height) && (pageNo.test(l.text) || (pages.length >= 3 && counts.get(key(l.text)) >= limit))));
      removed += before - p.lines.length;
    });
    return removed;
  }

  // ---------- Gliederung ----------
  const BULLET = /^([•●▪■◦○·∙‣⁃\-–—*+»✓✔➢➤►▶□❑])\s+(.*)$/;
  const ORDERED = /^((?:\d{1,2}|[a-zA-Z]|[ivxIVX]{1,4})[.)])\s+(.*)$/;

  function joinLines(parts) {
    let s = '';
    for (const p of parts) {
      if (!s) { s = p; continue; }
      if (/[A-Za-zÄÖÜäöüß]-$/.test(s) && /^[a-zäöüß]/.test(p)) s = s.slice(0, -1) + p;
      else s += ' ' + p;
    }
    return s;
  }

  function mode(values) {
    const m = new Map();
    let best = null, bestN = -1;
    for (const [v, w] of values) { const n = (m.get(v) || 0) + w; m.set(v, n); if (n > bestN) { bestN = n; best = v; } }
    return best;
  }
  function median(a) { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }

  // pages: [{ lines: [{text,size,x0,top,bold,paraStart?}] }] -> blocks
  // loose: für Texterkennung, wo Fettdruck fehlt. Eine kurze, allein stehende Zeile gilt dann als Überschrift.
  function structure(pages, { pageBreaks = false, loose = pages.every((p) => p.ocr) } = {}) {
    const all = pages.flatMap((p) => p.lines);
    if (!all.length) return [];
    const round = (s) => Math.round(s * 2) / 2;
    const body = mode(all.map((l) => [round(l.size), l.text.length])) || 10;
    const gaps = [];
    pages.forEach((p) => {
      for (let i = 1; i < p.lines.length; i++) {
        const a = p.lines[i - 1], b = p.lines[i], g = b.top - a.top;
        if (g > 0 && Math.abs(a.size - body) < body * 0.1 && Math.abs(b.size - body) < body * 0.1) gaps.push(g);
      }
    });
    const lead = median(gaps.filter((g) => g < body * 3)) || body * 1.25;

    const headingKind = (b) => {
      const text = b.parts.join(' ');
      if (b.parts.length > 3 || text.length > 180 || !/[A-Za-zÄÖÜäöüß]/.test(text)) return false;
      if (b.size >= body * 1.15) return true;
      if (b.bold && b.size >= body * 0.95 && text.length <= 120 && !/[.,;]$/.test(text) && b.parts.length <= 2) return true;
      if (loose && b.parts.length === 1 && b.size >= body * 0.85 && text.length <= 60 && /^[A-ZÄÖÜ0-9]/.test(text) && !/[.,;:!?]$/.test(text) && text.split(/\s+/).length <= 7) return 'loose';
      return false;
    };

    const out = [];
    pages.forEach((p, pi) => {
      const blocks = [];
      let cur = null;
      const push = () => { if (cur) blocks.push(cur); cur = null; };
      p.lines.forEach((l, i) => {
        const prev = p.lines[i - 1];
        // Nummerierte Zeilen in großer oder fetter Schrift sind Überschriften wie „1. Ziele“, keine Listenpunkte
        const looksHeading = l.size >= body * 1.15 || (l.bold && l.text.length <= 120);
        const bm = l.text.match(BULLET), om = !bm && !looksHeading && l.text.match(ORDERED);
        const sizeJump = cur && Math.abs(l.size - cur.size) > Math.max(cur.size, l.size) * 0.12;
        const boldJump = cur && cur.kind !== 'item' && cur.bold !== l.bold;
        const gap = prev ? l.top - prev.top : 0;
        const bigGap = prev && (gap > Math.max(lead, l.size * 1.1) * 1.35 || gap < -l.size * 0.5);
        if (bm || om) {
          push();
          cur = { kind: 'item', ordered: !!om, parts: [(bm ? bm[2] : om[2]).trim()], marker: om ? om[1] : null, size: l.size, bold: l.bold, x0: l.x0 };
          return;
        }
        // Fortsetzungszeile eines Listenpunkts: eingerückt, ohne Absatzabstand
        if (cur && cur.kind === 'item' && !bigGap && !sizeJump && !l.paraStart && l.x0 > cur.x0 + l.size * 0.3) { cur.parts.push(l.text); return; }
        if (!cur || cur.kind === 'item' || sizeJump || boldJump || bigGap || l.paraStart) {
          push();
          cur = { kind: 'para', parts: [l.text], size: l.size, bold: l.bold, x0: l.x0 };
          return;
        }
        cur.parts.push(l.text);
      });
      push();

      // Blöcke einordnen
      const typed = blocks.map((b) => {
        if (b.kind === 'item') return { type: 'item', ordered: b.ordered, text: joinLines(b.parts) };
        const hk = headingKind(b);
        if (hk) return { type: 'heading', key: hk === 'loose' ? body + 0.25 : Math.round(b.size) + (b.bold ? 0.5 : 0), text: b.parts.join(' ') };
        return { type: 'paragraph', text: joinLines(b.parts), size: b.size };
      });
      if (pi > 0) {
        if (pageBreaks) out.push({ type: 'pagebreak' });
        else {
          // Absatz über den Seitenwechsel zusammenfügen
          const last = out[out.length - 1], first = typed[0];
          if (last && first && last.type === 'paragraph' && first.type === 'paragraph' && !/[.!?:;]["“”»)]?$/.test(last.text) && Math.abs(last.size - first.size) < body * 0.1) {
            last.text = joinLines([last.text, first.text]);
            typed.shift();
          }
        }
      }
      out.push(...typed);
    });

    // Allein stehende kurze Zeile ohne folgenden Text ist keine Überschrift
    out.forEach((b, i) => {
      if (b.type === 'heading' && b.key === body + 0.25) {
        const next = out[i + 1];
        if (!next || next.type === 'heading' || next.type === 'pagebreak') { b.type = 'paragraph'; b.size = body; }
      }
    });

    // Fortlaufend nummerierte Absätze („1 Workshop“, „2 Pilot“) sind eine nummerierte Liste
    for (let i = 0; i < out.length; i++) {
      const m = out[i].type === 'paragraph' && out[i].text.match(/^(\d{1,2})\s+(\S.*)$/);
      if (!m) continue;
      let j = i, n = +m[1];
      while (j + 1 < out.length && out[j + 1].type === 'paragraph') {
        const m2 = out[j + 1].text.match(/^(\d{1,2})\s+(\S.*)$/);
        if (!m2 || +m2[1] !== n + 1) break;
        j++; n++;
      }
      if (j > i) {
        for (let k = i; k <= j; k++) out[k] = { type: 'item', ordered: true, text: out[k].text.replace(/^\d{1,2}\s+/, '') };
        i = j;
      }
    }

    // Überschriftenebenen nach Größe vergeben
    const keys = [...new Set(out.filter((b) => b.type === 'heading').map((b) => b.key))].sort((a, b) => b - a);
    out.forEach((b) => { if (b.type === 'heading') b.level = Math.min(3, keys.indexOf(b.key) + 1); });

    // Listenpunkte zu Listen bündeln
    const blocks = [];
    for (const b of out) {
      const last = blocks[blocks.length - 1];
      if (b.type === 'item') {
        if (last && last.type === 'list' && last.ordered === b.ordered) last.items.push(b.text);
        else blocks.push({ type: 'list', ordered: b.ordered, items: [b.text] });
      } else if (b.type === 'pagebreak') {
        if (last && last.type !== 'pagebreak') blocks.push(b);
      } else {
        blocks.push({ type: b.type, level: b.level, text: b.text });
      }
    }
    while (blocks.length && blocks[blocks.length - 1].type === 'pagebreak') blocks.pop();
    return blocks;
  }

  function stats(blocks) {
    const s = { headings: 0, paragraphs: 0, lists: 0, words: 0 };
    for (const b of blocks) {
      if (b.type === 'heading') s.headings++;
      if (b.type === 'paragraph') s.paragraphs++;
      if (b.type === 'list') s.lists++;
      const t = b.text || (b.items || []).join(' ');
      s.words += (t.match(/\S+/g) || []).length;
    }
    return s;
  }

  function toPlainText(blocks) {
    return blocks.map((b) => {
      if (b.type === 'pagebreak') return '';
      if (b.type === 'list') return b.items.map((t, i) => (b.ordered ? (i + 1) + '. ' : '• ') + t).join('\n');
      return b.text;
    }).join('\n\n').replace(/\n{3,}/g, '\n\n');
  }

  // ---------- PDF -> Blöcke ----------
  // onProgress(text); ocrLangs: Sprachen für Seiten ohne Textebene
  async function pdfToBlocks(bytes, { pageBreaks, ocrLangs, onProgress }) {
    const pdf = await C.openPreview(bytes);
    const pages = [];
    const scanned = [];
    try {
      for (let n = 1; n <= pdf.numPages; n++) {
        onProgress?.('Seite ' + n + ' von ' + pdf.numPages + ' wird gelesen');
        const page = await pdf.getPage(n);
        const p = await pdfLines(page);
        const chars = p.lines.reduce((a, l) => a + l.text.length, 0);
        if (chars < 20) scanned.push(n - 1);
        pages.push(p);
      }
      let confidence = null;
      if (scanned.length && ocrLangs && ocrLangs.length) {
        onProgress?.('Texterkennung wird vorbereitet');
        const worker = await createOcr(ocrLangs);
        const confs = [];
        try {
          for (let k = 0; k < scanned.length; k++) {
            const i = scanned[k];
            onProgress?.('Texterkennung Seite ' + (i + 1) + ' (' + (k + 1) + ' von ' + scanned.length + ')');
            const page = await pdf.getPage(i + 1);
            const base = page.getViewport({ scale: 1 });
            const vp = page.getViewport({ scale: Math.min(4, 2200 / Math.max(base.width, base.height)) });
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
            const g = canvas.getContext('2d');
            g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvas, canvasContext: g, viewport: vp }).promise;
            page.cleanup();
            const r = await ocrImage(worker, canvas);
            pages[i] = { lines: r.lines, height: canvas.height, width: canvas.width, ocr: true };
            confs.push(r.confidence);
            canvas.width = canvas.height = 0;
          }
        } finally { await worker.terminate(); }
        confidence = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null;
      }
      onProgress?.('Gliederung wird erkannt');
      // Getrennt gliedern, falls Textseiten und erkannte Seiten gemischt sind: andere Maßeinheiten
      const removed = dropRunningLines(pages.filter((p) => !p.ocr));
      const blocks = structureMixed(pages, pageBreaks);
      return { blocks, pages: pdf.numPages, scanned: scanned.length, ocrDone: !!(scanned.length && ocrLangs && ocrLangs.length), confidence, removed };
    } finally {
      try { await (pdf.loadingTask ? pdf.loadingTask.destroy() : pdf.cleanup()); } catch { /* egal */ }
    }
  }

  function structureMixed(pages, pageBreaks) {
    const anyOcr = pages.some((p) => p.ocr), anyText = pages.some((p) => !p.ocr);
    if (!(anyOcr && anyText)) return structure(pages, { pageBreaks });
    // Seitenweise Gruppen gleicher Herkunft einzeln gliedern und aneinanderhängen
    const out = [];
    let i = 0;
    while (i < pages.length) {
      let j = i;
      while (j + 1 < pages.length && !!pages[j + 1].ocr === !!pages[i].ocr) j++;
      if (out.length && pageBreaks) out.push({ type: 'pagebreak' });
      out.push(...structure(pages.slice(i, j + 1), { pageBreaks }));
      i = j + 1;
    }
    return out;
  }

  // ---------- Bilder -> Blöcke ----------
  async function imagesToBlocks(files, { langs, pageBreaks, onProgress }) {
    onProgress?.('Texterkennung wird vorbereitet');
    let current = 0;
    const worker = await createOcr(langs, (p) => onProgress?.('Bild ' + current + ' von ' + files.length + ' · ' + Math.round(p * 100) + ' %'));
    const blocks = [], confs = [];
    try {
      for (let k = 0; k < files.length; k++) {
        current = k + 1;
        onProgress?.('Bild ' + current + ' von ' + files.length + ' wird vorbereitet');
        const canvas = await imageToCanvas(files[k]);
        const r = await ocrImage(worker, canvas);
        canvas.width = canvas.height = 0;
        confs.push(r.confidence);
        const part = structure([{ lines: r.lines, ocr: true }], { pageBreaks: false });
        if (k > 0 && part.length && pageBreaks) blocks.push({ type: 'pagebreak' });
        blocks.push(...part);
      }
    } finally { await worker.terminate(); }
    return { blocks, confidence: confs.reduce((a, b) => a + b, 0) / (confs.length || 1) };
  }

  // ---------- DOCX ----------
  const xmlEsc = (s) => String(s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

  function run(text) { return `<w:r><w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r>`; }

  async function buildDocx(blocks, { title = 'Dokument' } = {}) {
    const body = [];
    const nums = [];
    for (const b of blocks) {
      if (b.type === 'heading') body.push(`<w:p><w:pPr><w:pStyle w:val="Heading${b.level}"/></w:pPr>${run(b.text)}</w:p>`);
      else if (b.type === 'paragraph') body.push(`<w:p>${run(b.text)}</w:p>`);
      else if (b.type === 'pagebreak') body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      else if (b.type === 'list') {
        const numId = nums.length + 1;
        nums.push(b.ordered ? 2 : 1);
        for (const item of b.items) body.push(`<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${numId}"/></w:numPr></w:pPr>${run(item)}</w:p>`);
      }
    }
    if (!body.length) body.push('<w:p/>');

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${W}><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1417" w:bottom="1134" w:left="1417" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;

    const heading = (n, size, before) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${before}" w:after="80"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr></w:style>`;
    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="de-DE"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
${heading(1, 32, 360)}${heading(2, 26, 280)}${heading(3, 23, 200)}
<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:uiPriority w:val="34"/><w:qFormat/><w:pPr><w:spacing w:after="60"/><w:ind w:left="720"/><w:contextualSpacing/></w:pPr></w:style>
</w:styles>`;

    const level = (fmt, text, font) => `<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr>${font ? `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:hint="default"/></w:rPr>` : ''}</w:lvl>`;
    const numberingXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering ${W}><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="singleLevel"/>${level('bullet', '•', 'Calibri')}</w:abstractNum><w:abstractNum w:abstractNumId="2"><w:multiLevelType w:val="singleLevel"/>${level('decimal', '%1.', '')}</w:abstractNum>${nums.map((a, i) => `<w:num w:numId="${i + 1}"><w:abstractNumId w:val="${a}"/>${a === 2 ? '<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride>' : ''}</w:num>`).join('')}</w:numbering>`;

    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const zip = new JSZip();
    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`);
    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
    zip.file('word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`);
    zip.file('word/document.xml', documentXml);
    zip.file('word/styles.xml', stylesXml);
    zip.file('word/numbering.xml', numberingXml);
    zip.file('docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEsc(title)}</dc:title><dc:creator>Arbeitsplatz</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`);
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
  }

  async function ocrFileLines(file, langs = ['deu']) { const w = await createOcr(langs); try { return (await ocrImage(w, await imageToCanvas(file))).lines; } finally { await w.terminate(); } }

  window.TextCore = { pdfToBlocks, imagesToBlocks, structure, buildDocx, stats, toPlainText, ocrFileLines };
})();

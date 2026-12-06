// PDF-Kern: alle Arbeit passiert im Browser.
// qpdf (WebAssembly) entschlüsselt und optimiert, pdf-lib baut Dokumente um, pdf.js zeichnet Vorschauen.
(function () {
  'use strict';
  const { PDFDocument, PDFName, PDFArray, PDFRawStream, PDFNumber, PDFDict, PDFRef, decodePDFRawStream } = PDFLib;

  class PasswordNeeded extends Error { constructor(m) { super(m || 'Für diese Datei ist ein Passwort nötig.'); this.name = 'PasswordNeeded'; } }
  class WrongPassword extends Error { constructor() { super('Das Passwort stimmt nicht.'); this.name = 'WrongPassword'; } }
  class NotAPdf extends Error { constructor() { super('Die Datei ist keine lesbare PDF.'); this.name = 'NotAPdf'; } }

  // Eingebettete Dateien liegen in der gebauten Fassung als <script type="text/plain" id="asset:NAME">.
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

  // ---------- qpdf ----------
  let wasmUrl = null;
  // qpdf-Läufe nacheinander, weil die Fehlerausgabe über console.error abgefangen wird
  let queue = Promise.resolve();
  function qpdf(args, input, withOutput = true) {
    const run = queue.then(() => qpdfNow(args, input, withOutput));
    queue = run.catch(() => {});
    return run;
  }
  async function qpdfNow(args, input, withOutput) {
    if (!wasmUrl) wasmUrl = URL.createObjectURL(new Blob([await assetBytes('qpdf.wasm')], { type: 'application/wasm' }));
    const errors = [];
    const realError = console.error;
    console.error = (...a) => errors.push(a.join(' '));
    let code, output = null;
    try {
      const m = await Module({ locateFile: () => wasmUrl, print: () => {} });
      m.FS.writeFile('/in.pdf', input);
      const argv = withOutput ? [...args, '/in.pdf', '/out.pdf'] : [...args, '/in.pdf'];
      try { code = m.callMain(argv); } catch (e) { code = typeof e?.status === 'number' ? e.status : 2; if (typeof e?.status !== 'number') errors.push(String(e?.message || e)); }
      if (withOutput && (code === 0 || code === 3)) { try { output = m.FS.readFile('/out.pdf'); } catch { output = null; } }
    } finally {
      console.error = realError;
    }
    return { code, output, errors: errors.join('\n') };
  }

  function looksLikePdf(bytes) {
    const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024));
    return head.includes('%PDF-');
  }

  // Liefert { encrypted, needsPassword }
  // qpdf --requires-password: 0 = Passwort nötig, 3 = verschlüsselt ohne Öffnen-Passwort, 2 = nicht verschlüsselt.
  // Diese qpdf-Fassung meldet ein fehlendes Öffnen-Passwort als Code 2 mit „invalid password“.
  async function inspect(bytes) {
    if (!looksLikePdf(bytes)) throw new NotAPdf();
    const req = await qpdf(['--requires-password'], bytes, false);
    if (req.code === 0 || /invalid password/i.test(req.errors)) return { encrypted: true, needsPassword: true };
    if (req.code === 3) return { encrypted: true, needsPassword: false };
    return { encrypted: false, needsPassword: false };
  }

  async function decrypt(bytes, password = '') {
    const r = await qpdf(['--decrypt', '--password=' + password], bytes);
    if (r.output) return r.output;
    if (/invalid password/i.test(r.errors)) throw password ? new WrongPassword() : new PasswordNeeded();
    throw new NotAPdf();
  }

  // Liest eine Datei und gibt unverschlüsselte Bytes zurück. Bearbeitungssperren werden still entfernt.
  async function openPlain(file, password) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const info = await inspect(bytes);
    if (!info.encrypted) return { bytes, info };
    if (info.needsPassword && !password) throw new PasswordNeeded();
    return { bytes: await decrypt(bytes, password || ''), info };
  }

  async function optimize(bytes) {
    const r = await qpdf(['--object-streams=generate', '--compress-streams=y', '--recompress-flate', '--compression-level=9'], bytes);
    return r.output || bytes;
  }

  async function load(bytes) {
    try { return await PDFDocument.load(bytes, { updateMetadata: false }); }
    catch { throw new NotAPdf(); }
  }

  async function pageCount(bytes) { return (await load(bytes)).getPageCount(); }

  // ---------- Zusammenführen ----------
  async function merge(list, onProgress) {
    const out = await PDFDocument.create();
    for (let i = 0; i < list.length; i++) {
      onProgress?.(i + 1, list.length);
      const src = await load(list[i]);
      const pages = await out.copyPages(src, src.getPageIndices());
      pages.forEach((p) => out.addPage(p));
    }
    return out.save({ useObjectStreams: true });
  }

  // ---------- Seiten ----------
  // "1-3, 5, 8-" -> [0,1,2,4,7,8,...]; wirft bei Unsinn
  function parseRanges(text, count) {
    const result = new Set();
    const parts = String(text).split(/[,;\s]+/).filter(Boolean);
    for (const part of parts) {
      const m = part.match(/^(\d*)\s*[-–]\s*(\d*)$/) || part.match(/^(\d+)$/);
      if (!m) throw new Error('„' + part + '“ ist keine Seitenangabe.');
      let a, b;
      if (m.length === 2) { a = b = +m[1]; }
      else { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : count; }
      if (a < 1 || b < 1) throw new Error('Seiten beginnen bei 1.');
      if (a > count || b > count) throw new Error('Die Datei hat nur ' + count + ' Seiten.');
      if (a > b) [a, b] = [b, a];
      for (let i = a; i <= b; i++) result.add(i - 1);
    }
    return [...result].sort((x, y) => x - y);
  }

  function formatRanges(indices) {
    const s = [...indices].sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < s.length; i++) {
      let j = i;
      while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
      out.push(j > i ? (s[i] + 1) + '–' + (s[j] + 1) : String(s[i] + 1));
      i = j;
    }
    return out.join(', ');
  }

  async function extract(bytes, indices) {
    const src = await load(bytes);
    const out = await PDFDocument.create();
    const pages = await out.copyPages(src, indices);
    pages.forEach((p) => out.addPage(p));
    return out.save({ useObjectStreams: true });
  }

  async function extractEach(bytes, indices, baseName, onProgress) {
    const src = await load(bytes);
    const zip = new JSZip();
    const width = String(src.getPageCount()).length;
    for (let k = 0; k < indices.length; k++) {
      onProgress?.(k + 1, indices.length);
      const out = await PDFDocument.create();
      const [p] = await out.copyPages(src, [indices[k]]);
      out.addPage(p);
      zip.file(baseName + '-seite-' + String(indices[k] + 1).padStart(width, '0') + '.pdf', await out.save({ useObjectStreams: true }));
    }
    return zip.generateAsync({ type: 'blob', compression: 'STORE' });
  }

  // ---------- Verkleinern ----------
  const LEVELS = {
    schonend: null,
    empfohlen: { maxPx: 2000, quality: 0.72 },
    stark: { maxPx: 1200, quality: 0.5 },
  };

  function filterNames(dict) {
    const f = dict.get(PDFName.of('Filter'));
    if (!f) return [];
    if (f instanceof PDFName) return [f.asString()];
    if (f instanceof PDFArray) return f.asArray().map((x) => (x instanceof PDFName ? x.asString() : '?'));
    return ['?'];
  }

  function num(ctx, v) { const x = ctx.lookup(v); return x instanceof PDFNumber ? x.asNumber() : null; }

  function colorComponents(ctx, cs) {
    cs = ctx.lookup(cs);
    if (cs instanceof PDFName) return { '/DeviceRGB': 3, '/DeviceGray': 1, '/DeviceCMYK': 4 }[cs.asString()] || null;
    if (cs instanceof PDFArray && cs.size() === 2) {
      const kind = cs.get(0);
      if (kind instanceof PDFName && kind.asString() === '/ICCBased') {
        const icc = ctx.lookup(cs.get(1));
        const n = icc && icc.dict ? num(ctx, icc.dict.get(PDFName.of('N'))) : null;
        return n;
      }
    }
    return null;
  }

  // PNG-Prädiktoren (Predictor >= 10) zurückrechnen, 8 Bit je Kanal
  function unpredict(data, colors, columns) {
    const bpp = colors, rowLen = colors * columns;
    const rows = Math.floor(data.length / (rowLen + 1));
    const out = new Uint8Array(rows * rowLen);
    for (let r = 0; r < rows; r++) {
      const type = data[r * (rowLen + 1)];
      const src = r * (rowLen + 1) + 1, dst = r * rowLen, prev = dst - rowLen;
      for (let i = 0; i < rowLen; i++) {
        const x = data[src + i];
        const a = i >= bpp ? out[dst + i - bpp] : 0;
        const b = r > 0 ? out[prev + i] : 0;
        const c = r > 0 && i >= bpp ? out[prev + i - bpp] : 0;
        let v;
        switch (type) {
          case 0: v = x; break;
          case 1: v = x + a; break;
          case 2: v = x + b; break;
          case 3: v = x + ((a + b) >> 1); break;
          case 4: { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); break; }
          default: throw new Error('predictor');
        }
        out[dst + i] = v & 255;
      }
    }
    return out;
  }

  function makeCanvas(w, h) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  async function canvasToJpeg(canvas, quality) {
    const blob = canvas.convertToBlob
      ? await canvas.convertToBlob({ type: 'image/jpeg', quality })
      : await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function sourceToCanvas(source, w, h, maxPx) {
    const scale = maxPx && Math.max(w, h) > maxPx ? maxPx / Math.max(w, h) : 1;
    const nw = Math.max(1, Math.round(w * scale)), nh = Math.max(1, Math.round(h * scale));
    const canvas = makeCanvas(nw, nh);
    const g = canvas.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, nw, nh);
    g.imageSmoothingQuality = 'high';
    g.drawImage(source, 0, 0, nw, nh);
    return { canvas, nw, nh };
  }

  async function recompressImages(doc, opts, onProgress) {
    const ctx = doc.context;
    const N = (s) => PDFName.of(s);
    // Bilder, die selbst als Maske dienen, bleiben unangetastet
    const maskRefs = new Set();
    const images = [];
    for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
      if (!(obj instanceof PDFRawStream)) continue;
      const d = obj.dict;
      if (d.get(N('Subtype')) !== N('Image')) continue;
      for (const k of ['SMask', 'Mask']) { const v = d.get(N(k)); if (v instanceof PDFRef) maskRefs.add(v.toString()); }
      images.push([ref, obj]);
    }
    const candidates = images.filter(([ref]) => !maskRefs.has(ref.toString()));
    let done = 0, changed = 0, saved = 0;
    for (const [ref, obj] of candidates) {
      onProgress?.(++done, candidates.length);
      try {
        const res = await recompressOne(ctx, obj, opts);
        if (res) { ctx.assign(ref, res.stream); changed++; saved += res.saved; }
      } catch { /* Bild bleibt wie es ist */ }
    }
    return { images: candidates.length, changed, saved };
  }

  async function recompressOne(ctx, obj, opts) {
    const N = (s) => PDFName.of(s);
    const d = obj.dict;
    if (d.get(N('ImageMask')) || d.get(N('Decode')) || d.get(N('Mask')) instanceof PDFArray) return null;
    const w = num(ctx, d.get(N('Width'))), h = num(ctx, d.get(N('Height')));
    const bpc = num(ctx, d.get(N('BitsPerComponent')));
    if (!w || !h || w * h < 4096) return null;
    const comps = colorComponents(ctx, d.get(N('ColorSpace')));
    if (comps !== 1 && comps !== 3) return null;
    const filters = filterNames(d);
    const original = obj.contents;
    if (original.length < 8192) return null;

    const SIMPLE = ['/ASCII85Decode', '/ASCIIHexDecode', '/FlateDecode', '/LZWDecode', '/RunLengthDecode'];
    const last = filters[filters.length - 1];
    const pre = filters.slice(0, -1);
    if (!pre.every((f) => SIMPLE.includes(f))) return null;

    let canvasInfo;
    if (last === '/DCTDecode') {
      let jpegBytes = original;
      if (pre.length) {
        const tmp = PDFDict.withContext(ctx);
        tmp.set(N('Filter'), ctx.obj(pre.map((f) => N(f.slice(1)))));
        jpegBytes = decodePDFRawStream(PDFRawStream.of(tmp, original)).decode();
      }
      const bmp = await createImageBitmap(new Blob([jpegBytes], { type: 'image/jpeg' }));
      canvasInfo = await sourceToCanvas(bmp, bmp.width, bmp.height, opts.maxPx);
      bmp.close?.();
    } else if (last === '/FlateDecode' && bpc === 8) {
      let raw = decodePDFRawStream(obj).decode();
      let parms = ctx.lookup(d.get(N('DecodeParms')));
      if (parms instanceof PDFArray) parms = ctx.lookup(parms.get(parms.size() - 1));
      const pred = parms instanceof PDFDict ? num(ctx, parms.get(N('Predictor'))) || 1 : 1;
      if (pred >= 10) raw = unpredict(raw, comps, w);
      else if (pred !== 1) return null;
      if (raw.length < w * h * comps) return null;
      const rgba = new Uint8ClampedArray(w * h * 4);
      for (let i = 0, j = 0; i < w * h; i++, j += comps) {
        const o = i * 4;
        if (comps === 3) { rgba[o] = raw[j]; rgba[o + 1] = raw[j + 1]; rgba[o + 2] = raw[j + 2]; }
        else { rgba[o] = rgba[o + 1] = rgba[o + 2] = raw[j]; }
        rgba[o + 3] = 255;
      }
      const bmp = await createImageBitmap(new ImageData(rgba, w, h));
      canvasInfo = await sourceToCanvas(bmp, w, h, opts.maxPx);
      bmp.close?.();
    } else {
      return null;
    }

    const jpeg = await canvasToJpeg(canvasInfo.canvas, opts.quality);
    if (jpeg.length >= original.length * 0.9) return null;

    const nd = PDFDict.withContext(ctx);
    for (const [k, v] of d.entries()) {
      const key = k.asString();
      if (['/Filter', '/DecodeParms', '/Length', '/Width', '/Height', '/BitsPerComponent', '/ColorSpace'].includes(key)) continue;
      nd.set(k, v);
    }
    nd.set(N('Filter'), N('DCTDecode'));
    nd.set(N('Width'), PDFNumber.of(canvasInfo.nw));
    nd.set(N('Height'), PDFNumber.of(canvasInfo.nh));
    nd.set(N('BitsPerComponent'), PDFNumber.of(8));
    const keepIcc = comps === 3 && ctx.lookup(d.get(N('ColorSpace'))) instanceof PDFArray;
    nd.set(N('ColorSpace'), keepIcc ? d.get(N('ColorSpace')) : N('DeviceRGB'));
    nd.set(N('Length'), PDFNumber.of(jpeg.length));
    return { stream: PDFRawStream.of(nd, jpeg), saved: original.length - jpeg.length };
  }

  // Liefert { bytes, stats, noGain }
  async function compress(bytes, level, onProgress) {
    const opts = LEVELS[level];
    let work = bytes, stats = { images: 0, changed: 0, saved: 0 };
    if (opts) {
      onProgress?.('Bilder werden gesucht');
      const doc = await load(bytes);
      stats = await recompressImages(doc, opts, (i, n) => onProgress?.('Bild ' + i + ' von ' + n + ' wird komprimiert'));
      if (stats.changed) work = await doc.save({ useObjectStreams: true });
    }
    onProgress?.('Datei wird aufgeräumt');
    await nextFrame();
    let out = await optimize(work);
    if (out.length >= bytes.length) {
      // auch die unveränderte Datei aufgeräumt probieren
      const alt = work === bytes ? out : await optimize(bytes);
      out = alt.length < out.length ? alt : out;
    }
    const noGain = out.length >= bytes.length;
    return { bytes: noGain ? bytes : out, stats, noGain };
  }

  function nextFrame() { return new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); }

  // ---------- pdf.js ----------
  let pdfjsPromise = null;
  function pdfjs() {
    return (pdfjsPromise ??= (async () => {
      const libUrl = URL.createObjectURL(new Blob([await assetText('pdf.min.mjs')], { type: 'text/javascript' }));
      const lib = await import(libUrl);
      // Aus einer per Doppelklick geöffneten Datei (file://) darf kein Modul-Worker starten.
      // pdf.js nimmt dann den hier geladenen Worker-Code und rechnet im Hauptthread.
      const workerUrl = URL.createObjectURL(new Blob([await assetText('pdf.worker.min.mjs')], { type: 'text/javascript' }));
      globalThis.pdfjsWorker = await import(workerUrl);
      lib.GlobalWorkerOptions.workerSrc = workerUrl;
      return lib;
    })().catch((e) => { pdfjsPromise = null; throw e; }));
  }

  async function openPreview(bytes) {
    const lib = await pdfjs();
    return lib.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise;
  }

  async function renderThumb(pdf, pageNo, canvas, cssWidth) {
    const page = await pdf.getPage(pageNo);
    const base = page.getViewport({ scale: 1 });
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const vp = page.getViewport({ scale: (cssWidth * ratio) / base.width });
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    canvas.style.aspectRatio = base.width + ' / ' + base.height;
    await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    page.cleanup();
  }

  window.PdfCore = {
    PasswordNeeded, WrongPassword, NotAPdf,
    inspect, decrypt, openPlain, optimize, merge, extract, extractEach, compress, pageCount,
    parseRanges, formatRanges, openPreview, renderThumb, nextFrame,
  };
})();

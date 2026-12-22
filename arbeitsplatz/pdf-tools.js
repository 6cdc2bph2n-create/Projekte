// Tools: PDF-Seiten ordnen, Stempel und Seitenzahlen, Metadaten, Schwärzen, Vergleichen, Bilder zu PDF, PDF zu Bildern, Bilder verkleinern
(function () {
  'use strict';
  const A = window.Arbeitsplatz, C = window.PdfCore, K = window.ToolKit;
  const { PDFDocument, StandardFonts, rgb, degrees, PDFName } = PDFLib;
  const { $, $$, esc, fmtSize, baseName } = A;
  const G_EDIT = 'PDF bearbeiten', G_CHECK = 'PDF schützen und prüfen', G_CONVERT = 'Bilder und PDF';
  const pages = (n) => n + (n === 1 ? ' Seite' : ' Seiten');
  const NEEDS_UNLOCK = 'Die Datei ist mit einem Passwort geschützt. Bitte zuerst unter „PDF entsperren“ öffnen.';

  const goRow = (label) => `<div class="actions"><button class="btn" type="button" id="go">${esc(label)}</button><p class="status" id="status" role="status" aria-live="polite"></p></div><div id="result"></div>`;
  async function run(btn, status, fn) {
    try { await A.busy(btn, status, fn); status.textContent = ''; }
    catch (e) { A.showError(status, e); }
  }
  const frow = (label, control, hint) => `<div class="frow"><label class="frow__label">${esc(label)}${control}</label>${hint ? `<p class="frow__hint">${esc(hint)}</p>` : ''}</div>`;
  const select = (id, opts, cur) => `<select class="field" id="${id}">${opts.map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const outName = (file, suffix, ext = '.pdf') => baseName(file.name) + suffix + ext;

  // ---------- Grundgerüst für Werkzeuge mit einer PDF ----------
  function singlePdfTool(def, { hint, body }) {
    const s = { file: null, bytes: null, count: 0, error: null, x: {}, pdf: null };
    const tool = { ...def, render };
    const closePdf = () => { try { s.pdf?.loadingTask?.destroy?.(); } catch { /* schon geschlossen */ } s.pdf = null; };
    s.preview = async () => (s.pdf ??= await C.openPreview(s.bytes));
    async function load(file) {
      closePdf();
      Object.assign(s, { file, bytes: null, count: 0, error: null, x: {} });
      render();
      try {
        const { bytes } = await C.openPlain(file);
        s.bytes = bytes;
        s.count = await C.pageCount(bytes);
      } catch (e) { s.error = e instanceof C.PasswordNeeded ? NEEDS_UNLOCK : A.errorText(e); }
      if (s.file === file && A.isCurrent(def.id)) render();
    }
    function render() {
      A.dropUrls();
      const v = A.view;
      if (!s.file) {
        v.innerHTML = A.head(tool) + A.dropzone('drop', { label: 'PDF auswählen' }) + (hint ? `<p class="fineprint">${esc(hint)}</p>` : '');
        A.bindDrop($('#drop'), (f) => load(f[0]));
        return;
      }
      const loading = !s.bytes && !s.error;
      v.innerHTML = A.head(tool) + A.fileCard(s.file, s.count ? ` · <span class="num">${pages(s.count)}</span>` : '') +
        (s.error ? `<p class="status is-error">${esc(s.error)}</p>` : loading ? '<p class="status">Datei wird gelesen …</p>' : '<div id="body"></div>');
      $('[data-act="reset"]').addEventListener('click', () => { closePdf(); Object.assign(s, { file: null, bytes: null, error: null, x: {} }); render(); });
      if (!loading && !s.error) body(s, $('#body'));
    }
    A.register('tools', tool);
    return tool;
  }

  // =====================================================================
  // Seiten ordnen
  // =====================================================================
  singlePdfTool({ id: 'seiten-ordnen', group: G_EDIT, label: 'Seiten drehen und ordnen', blurb: 'Seiten drehen, löschen und in eine neue Reihenfolge bringen.', keywords: 'rotieren umsortieren verschieben entfernen reihenfolge sortieren löschen' }, {
    hint: 'Die Vorschau zeigt jede Seite. Mit den Schaltflächen darunter drehst du, verschiebst oder löschst sie.',
    body(s, host) {
      const x = s.x;
      const file = s.file;
      x.pages = Array.from({ length: s.count }, (_, i) => ({ src: i, rot: 0, del: false }));
      host.innerHTML = `
        <ol class="pgrid" id="pgrid">${x.pages.map((p) => `<li class="pcard" data-src="${p.src}">
          <div class="pcard__page"><canvas aria-hidden="true"></canvas><span class="pcard__gone" aria-hidden="true">Gelöscht</span></div>
          <div class="pcard__bar">
            <span class="pcard__no num"></span>
            <button class="btn btn--bare" type="button" data-a="left" aria-label="Nach vorn">←</button>
            <button class="btn btn--bare" type="button" data-a="right" aria-label="Nach hinten">→</button>
            <button class="btn btn--bare" type="button" data-a="ccw" aria-label="Nach links drehen">↺</button>
            <button class="btn btn--bare" type="button" data-a="cw" aria-label="Nach rechts drehen">↻</button>
            <button class="btn btn--bare" type="button" data-a="del" aria-label="Löschen">✕</button>
          </div></li>`).join('')}</ol>
        <div class="actions"><button class="btn" type="button" id="go">Neue PDF erstellen</button>
          <button class="btn btn--quiet" type="button" id="reset">Zurücksetzen</button>
          <button class="btn btn--quiet" type="button" id="rotall">Alle nach rechts drehen</button>
          <p class="status" id="status" role="status" aria-live="polite"></p></div><div id="result"></div>`;
      const grid = $('#pgrid', host);
      const cards = new Map($$('.pcard', grid).map((li) => [+li.dataset.src, li]));
      const fit = (canvas, rot) => {
        const a = canvas.width / canvas.height || 0.707;
        canvas.style.width = (a >= 1 ? 100 : a * 100) + '%';
        canvas.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;
      };
      function layout() {
        x.pages.forEach((p, i) => {
          const li = cards.get(p.src);
          grid.append(li);
          $('.pcard__no', li).textContent = i + 1 + (p.src !== i ? ' (war ' + (p.src + 1) + ')' : '');
          li.classList.toggle('is-deleted', p.del);
          $('[data-a="left"]', li).disabled = i === 0;
          $('[data-a="right"]', li).disabled = i === x.pages.length - 1;
          $('[data-a="del"]', li).textContent = p.del ? 'Zurück' : '✕';
          $('[data-a="del"]', li).setAttribute('aria-label', p.del ? 'Seite behalten' : 'Löschen');
          fit($('canvas', li), p.rot);
        });
      }
      grid.addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        const li = b.closest('.pcard'), src = +li.dataset.src;
        const i = x.pages.findIndex((p) => p.src === src), p = x.pages[i];
        const a = b.dataset.a;
        if (a === 'left' || a === 'right') { const j = i + (a === 'left' ? -1 : 1); [x.pages[i], x.pages[j]] = [x.pages[j], x.pages[i]]; }
        else if (a === 'cw') p.rot = (p.rot + 90) % 360;
        else if (a === 'ccw') p.rot = (p.rot + 270) % 360;
        else if (a === 'del') p.del = !p.del;
        layout();
        if (a === 'left' || a === 'right') { const nb = $(`[data-a="${a}"]`, li); if (nb && !nb.disabled) nb.focus(); else $('[data-a="ccw"]', li).focus(); }
        else b.focus();
      });
      $('#reset', host).addEventListener('click', () => { x.pages = x.pages.slice().sort((a, b) => a.src - b.src).map((p) => ({ src: p.src, rot: 0, del: false })); layout(); });
      $('#rotall', host).addEventListener('click', () => { x.pages.forEach((p) => { p.rot = (p.rot + 90) % 360; }); layout(); });
      layout();
      s.preview().then((pdf) => {
        const entries = [...cards].map(([src, li]) => ({ canvas: $('canvas', li), pageNo: src + 1 }));
        K.lazyThumbs(pdf, entries, 150, { stale: () => s.file !== file || !A.isCurrent('seiten-ordnen'), onDrawn: (e) => { $('.pcard__page', e.canvas.closest('.pcard')).classList.add('is-drawn'); const p = x.pages.find((q) => q.src === e.pageNo - 1); fit(e.canvas, p ? p.rot : 0); } });
      }).catch(() => {});
      $('#go', host).addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
        const keep = x.pages.filter((p) => !p.del);
        if (!keep.length) throw new Error('Alle Seiten sind gelöscht. Mindestens eine Seite muss bleiben.');
        progress('Seiten werden zusammengesetzt');
        const src = await PDFDocument.load(s.bytes, { updateMetadata: false });
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, keep.map((p) => p.src));
        copied.forEach((pg, i) => {
          if (keep[i].rot) pg.setRotation(degrees((pg.getRotation().angle + keep[i].rot) % 360));
          out.addPage(pg);
        });
        const data = await out.save({ useObjectStreams: true });
        A.dropUrls();
        const rotated = keep.filter((p) => p.rot).length, moved = keep.some((p, i) => i > 0 && p.src < keep[i - 1].src);
        $('#result').innerHTML = A.receipt({
          rows: [['Seiten', s.count + ' → ' + keep.length], ['Gelöscht', String(x.pages.length - keep.length)], ['Gedreht', String(rotated)], ['Reihenfolge', moved ? 'geändert' : 'unverändert']],
          href: A.blobUrl(data, 'application/pdf'), fileName: outName(s.file, '-geordnet'),
        });
      }));
    },
  });

  // =====================================================================
  // Stempel: Seitenzahlen, Wasserzeichen, Stempeltext
  // =====================================================================
  const POS = [['um', 'Unten Mitte'], ['ur', 'Unten rechts'], ['ul', 'Unten links'], ['om', 'Oben Mitte'], ['or', 'Oben rechts'], ['ol', 'Oben links']];
  // Wandelt einen Punkt der sichtbaren Seite in Koordinaten der unrotierten Seite um
  function toRaw(page, X, Y, angle) {
    const r = ((page.getRotation().angle % 360) + 360) % 360;
    const { width: w, height: h } = page.getSize();
    if (r === 90) return { x: w - Y, y: X, rot: angle + 90 };
    if (r === 180) return { x: w - X, y: h - Y, rot: angle + 180 };
    if (r === 270) return { x: Y, y: h - X, rot: angle + 270 };
    return { x: X, y: Y, rot: angle };
  }
  const visualSize = (page) => { const r = page.getRotation().angle % 180; const { width: w, height: h } = page.getSize(); return r ? { W: h, H: w } : { W: w, H: h }; };
  const safeText = (font, t) => [...t].map((ch) => { try { font.encodeText(ch); return ch; } catch { return '?'; } }).join('');

  singlePdfTool({ id: 'stempel', group: G_EDIT, label: 'Seitenzahlen und Wasserzeichen', blurb: 'Seitenzahlen, Wasserzeichen wie „Entwurf“ und einen Stempeltext einsetzen.', keywords: 'nummerieren paginierung vertraulich entwurf stempel beschriften' }, {
    hint: 'Die Beschriftung wird auf die Seiten gesetzt. Der übrige Inhalt der PDF bleibt unverändert.',
    body(s, host) {
      const x = s.x;
      Object.assign(x, { num: true, numFmt: 'seite-von', numPos: 'um', wm: false, wmText: 'ENTWURF', wmStrength: '0.18', st: false, stText: 'Vertraulich', stPos: 'or', range: '' });
      host.innerHTML = `
        <fieldset class="group"><legend>Seitenzahlen</legend>
          <label class="check"><input type="checkbox" id="num" checked><span>Seitenzahlen einfügen</span></label>
          <div class="frow-grid">${frow('Format', select('numFmt', [['seite-von', 'Seite 1 von 5'], ['x-von', '1 / 5'], ['nur', '1']], x.numFmt))}${frow('Position', select('numPos', POS, x.numPos))}</div></fieldset>
        <fieldset class="group"><legend>Wasserzeichen</legend>
          <label class="check"><input type="checkbox" id="wm"><span>Diagonal über die Seite</span></label>
          <div class="frow-grid">${frow('Text', '<input class="field" id="wmText" type="text" maxlength="40" value="ENTWURF">')}${frow('Stärke', select('wmStrength', [['0.1', 'Dezent'], ['0.18', 'Mittel'], ['0.35', 'Kräftig']], x.wmStrength))}</div></fieldset>
        <fieldset class="group"><legend>Stempeltext</legend>
          <label class="check"><input type="checkbox" id="st"><span>Kurzer Text in Rot</span></label>
          <div class="frow-grid">${frow('Text', '<input class="field" id="stText" type="text" maxlength="60" value="Vertraulich">')}${frow('Position', select('stPos', POS, x.stPos))}</div></fieldset>
        ${frow('Nur auf diesen Seiten (leer = alle)', '<input class="field field--num" id="range" type="text" inputmode="numeric" placeholder="z. B. 1-3, 5" autocomplete="off">', 'Die Seitenzahl zählt weiter von Seite 1 der Datei.')}
        ${goRow('Beschriften')}`;
      const bind = (id, key, isCheck) => $('#' + id, host).addEventListener(isCheck ? 'change' : 'input', (e) => { x[key] = isCheck ? e.target.checked : e.target.value; });
      [['num', 'num', 1], ['numFmt', 'numFmt'], ['numPos', 'numPos'], ['wm', 'wm', 1], ['wmText', 'wmText'], ['wmStrength', 'wmStrength'], ['st', 'st', 1], ['stText', 'stText'], ['stPos', 'stPos'], ['range', 'range']].forEach(([id, key, c]) => bind(id, key, c));
      $('#go', host).addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
        if (!x.num && !x.wm && !x.st) throw new Error('Bitte mindestens eine Beschriftung einschalten.');
        if (x.wm && !x.wmText.trim()) throw new Error('Bitte einen Text für das Wasserzeichen eingeben.');
        if (x.st && !x.stText.trim()) throw new Error('Bitte einen Stempeltext eingeben.');
        const targets = new Set(x.range.trim() ? C.parseRanges(x.range, s.count) : Array.from({ length: s.count }, (_, i) => i));
        progress('Seiten werden beschriftet');
        const doc = await PDFDocument.load(s.bytes, { updateMetadata: false });
        const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
        const list = doc.getPages();
        const place = (pg, text, f, size, pos, color, margin = 28) => {
          const { W, H } = visualSize(pg), t = safeText(f, text), tw = f.widthOfTextAtSize(t, size);
          const X = pos[1] === 'l' ? margin : pos[1] === 'r' ? W - margin - tw : (W - tw) / 2;
          const Y = pos[0] === 'u' ? margin - size * 0.3 : H - margin - size * 0.7;
          const r = toRaw(pg, X, Y, 0);
          pg.drawText(t, { x: r.x, y: r.y, size, font: f, color, rotate: degrees(r.rot % 360) });
        };
        let done = 0;
        list.forEach((pg, i) => {
          if (!targets.has(i)) return;
          done++;
          if (x.wm) {
            const { W, H } = visualSize(pg), t = safeText(bold, x.wmText.trim().toUpperCase());
            const size = Math.max(24, Math.min(140, (Math.hypot(W, H) * 0.62) / Math.max(1, bold.widthOfTextAtSize(t, 1))));
            const tw = bold.widthOfTextAtSize(t, size), a = Math.PI / 4;
            const X = W / 2 - (tw / 2) * Math.cos(a) + size * 0.3 * Math.sin(a), Y = H / 2 - (tw / 2) * Math.sin(a) - size * 0.3 * Math.cos(a);
            const r = toRaw(pg, X, Y, 45);
            pg.drawText(t, { x: r.x, y: r.y, size, font: bold, color: rgb(0.45, 0.45, 0.45), opacity: +x.wmStrength, rotate: degrees(r.rot % 360) });
          }
          if (x.st) place(pg, x.stText.trim(), bold, 13, x.stPos, rgb(0.72, 0.1, 0.1), 30);
          if (x.num) {
            const n = i + 1, t = x.numFmt === 'nur' ? String(n) : x.numFmt === 'x-von' ? `${n} / ${s.count}` : `Seite ${n} von ${s.count}`;
            place(pg, t, font, 10, x.numPos, rgb(0.2, 0.2, 0.2));
          }
        });
        const data = await doc.save({ useObjectStreams: true });
        A.dropUrls();
        const used = [x.num && 'Seitenzahlen', x.wm && 'Wasserzeichen', x.st && 'Stempeltext'].filter(Boolean).join(', ');
        $('#result').innerHTML = A.receipt({
          rows: [['Beschriftet', pages(done)], ['Eingefügt', used]], href: A.blobUrl(data, 'application/pdf'), fileName: outName(s.file, '-beschriftet'),
          note: x.num && x.st && x.numPos === x.stPos ? 'Seitenzahl und Stempeltext liegen an derselben Stelle und überlagern sich.' : '',
        });
      }));
    },
  });

  // =====================================================================
  // Metadaten
  // =====================================================================
  singlePdfTool({ id: 'metadaten', group: G_CHECK, label: 'Metadaten anzeigen und entfernen', blurb: 'Autor, Titel, Programm und weitere versteckte Angaben einer PDF prüfen, ändern oder löschen.', keywords: 'eigenschaften autor ersteller anonymisieren datenschutz bereinigen xmp' }, {
    hint: 'PDFs tragen oft Angaben wie Autor, Programm und Bearbeitungszeit mit. Vor dem Weitergeben lassen sich diese entfernen.',
    body(s, host) {
      const x = s.x;
      host.innerHTML = '<p class="status">Angaben werden gelesen …</p>';
      (async () => {
        const doc = await PDFDocument.load(s.bytes, { updateMetadata: false });
        const fmt = (d) => (d ? d.toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : '–');
        const hasXmp = !!doc.catalog.get(PDFName.of('Metadata'));
        x.fields = [['title', 'Titel', doc.getTitle()], ['author', 'Autor', doc.getAuthor()], ['subject', 'Thema', doc.getSubject()], ['keywords', 'Stichwörter', doc.getKeywords()], ['creator', 'Erstellt mit', doc.getCreator()], ['producer', 'PDF-Software', doc.getProducer()]];
        if (!s.file || !A.isCurrent('metadaten')) return;
        host.innerHTML = `
          <dl class="receipt__rows meta-ro"><div><dt>Erstellt</dt><dd class="num">${esc(fmt(doc.getCreationDate()))}</dd></div><div><dt>Geändert</dt><dd class="num">${esc(fmt(doc.getModificationDate()))}</dd></div><div><dt>Zusatzdaten (XMP)</dt><dd class="num">${hasXmp ? 'vorhanden' : 'keine'}</dd></div></dl>
          <div class="frow-grid frow-grid--2">${x.fields.map(([k, l, v]) => frow(l, `<input class="field" id="m-${k}" type="text" value="${esc(v || '')}" autocomplete="off">`)).join('')}</div>
          <fieldset class="options options--inline"><legend>Speichern</legend>
            <label class="option option--compact"><input type="radio" name="mm" value="all" checked><span class="option__name">Alle Angaben entfernen</span></label>
            <label class="option option--compact"><input type="radio" name="mm" value="edit"><span class="option__name">Felder wie oben speichern</span></label></fieldset>
          ${goRow('Neue PDF erstellen')}`;
        $$('input[name="mm"]', host).forEach((r) => r.addEventListener('change', () => { x.mode = r.value; }));
        x.mode = 'all';
        $('#go', host).addEventListener('click', (e) => run(e.currentTarget, $('#status'), async () => {
          const d = await PDFDocument.load(s.bytes, { updateMetadata: false });
          d.catalog.delete(PDFName.of('Metadata'));
          const v = (k) => $('#m-' + k, host).value.trim();
          if (x.mode === 'all') { delete d.context.trailerInfo.Info; }
          else {
            d.setTitle(v('title')); d.setAuthor(v('author')); d.setSubject(v('subject')); d.setKeywords(v('keywords') ? [v('keywords')] : []); d.setCreator(v('creator')); d.setProducer(v('producer'));
          }
          const data = await d.save({ useObjectStreams: true, updateMetadata: false });
          A.dropUrls();
          $('#result').innerHTML = A.receipt({
            rows: [['Angaben', x.mode === 'all' ? 'alle entfernt' : 'gespeichert'], ['Zusatzdaten (XMP)', hasXmp ? 'entfernt' : 'keine vorhanden']],
            href: A.blobUrl(data, 'application/pdf'), fileName: outName(s.file, x.mode === 'all' ? '-bereinigt' : '-metadaten'),
            note: 'Versteckter Text, Anmerkungen und Dateianhänge bleiben bestehen. Für echtes Schwärzen gibt es die Funktion „PDF schwärzen“.',
          });
        }));
      })().catch((e) => { host.innerHTML = `<p class="status is-error">${esc(A.errorText(e))}</p>`; });
    },
  });

  // =====================================================================
  // Schwärzen
  // =====================================================================
  const REDACT_W = 720;
  singlePdfTool({ id: 'schwaerzen', group: G_CHECK, label: 'PDF schwärzen', blurb: 'Stellen mit der Maus markieren und unwiderruflich schwärzen, auch der darunterliegende Text fällt weg.', keywords: 'schwärzen unkenntlich redigieren redact geheimhalten ausblenden anonymisieren' }, {
    hint: 'Markierte Seiten werden als Bild neu aufgebaut. Der geschwärzte Text ist danach nicht mehr auslesbar. Übrige Seiten bleiben unverändert.',
    body(s, host) {
      const x = s.x, file = s.file;
      x.page = 0; x.rects = {};
      host.innerHTML = `
        <div class="redact__bar"><button class="btn btn--quiet" type="button" id="prev">←</button><span class="num" id="pageno"></span><button class="btn btn--quiet" type="button" id="next">→</button>
          <button class="btn btn--quiet" type="button" id="undo">Letzte Markierung zurücknehmen</button><span class="redact__count num" id="count"></span></div>
        <div class="redact__stage" id="stage"><canvas id="rcanvas" aria-label="Seitenvorschau"></canvas><div class="redact__layer" id="layer"></div></div>
        <p class="fineprint">Ziehe mit der Maus oder dem Finger ein Rechteck über die Stelle, die geschwärzt werden soll. Ein Klick auf eine Markierung löscht sie.</p>
        ${goRow('Schwärzen und neue PDF erstellen')}`;
      const canvas = $('#rcanvas', host), layer = $('#layer', host);
      const rects = () => (x.rects[x.page] ??= []);
      const total = () => Object.values(x.rects).reduce((n, r) => n + r.length, 0);
      function drawRects() {
        layer.innerHTML = rects().map((r, i) => `<button type="button" class="redact__box" data-i="${i}" aria-label="Markierung ${i + 1} löschen" style="left:${r.x * 100}%;top:${r.y * 100}%;width:${r.w * 100}%;height:${r.h * 100}%"></button>`).join('');
        $('#pageno', host).textContent = `Seite ${x.page + 1} von ${s.count}`;
        $('#prev', host).disabled = x.page === 0; $('#next', host).disabled = x.page >= s.count - 1;
        const t = total(); $('#count', host).textContent = t ? t + (t === 1 ? ' Markierung' : ' Markierungen') + ' auf ' + pages(Object.values(x.rects).filter((r) => r.length).length) : 'Noch nichts markiert';
      }
      let token = 0;
      async function showPage() {
        const my = ++token;
        drawRects();
        const pdf = await s.preview();
        if (my !== token || s.file !== file) return;
        await C.renderThumb(pdf, x.page + 1, canvas, REDACT_W);
        if (my === token) canvas.style.width = '100%';
      }
      $('#prev', host).addEventListener('click', () => { x.page--; showPage(); });
      $('#next', host).addEventListener('click', () => { x.page++; showPage(); });
      $('#undo', host).addEventListener('click', () => { rects().pop(); drawRects(); });
      layer.addEventListener('click', (e) => { const b = e.target.closest('.redact__box'); if (b) { rects().splice(+b.dataset.i, 1); drawRects(); } });
      let drag = null;
      layer.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.redact__box')) return;
        const b = layer.getBoundingClientRect();
        drag = { b, x0: (e.clientX - b.left) / b.width, y0: (e.clientY - b.top) / b.height, el: document.createElement('div') };
        drag.el.className = 'redact__box is-new'; layer.append(drag.el); layer.setPointerCapture(e.pointerId); e.preventDefault();
      });
      layer.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const cx = Math.min(1, Math.max(0, (e.clientX - drag.b.left) / drag.b.width)), cy = Math.min(1, Math.max(0, (e.clientY - drag.b.top) / drag.b.height));
        drag.r = { x: Math.min(drag.x0, cx), y: Math.min(drag.y0, cy), w: Math.abs(cx - drag.x0), h: Math.abs(cy - drag.y0) };
        Object.assign(drag.el.style, { left: drag.r.x * 100 + '%', top: drag.r.y * 100 + '%', width: drag.r.w * 100 + '%', height: drag.r.h * 100 + '%' });
      });
      const endDrag = () => { if (!drag) return; const r = drag.r; drag.el.remove(); drag = null; if (r && r.w * REDACT_W > 4 && r.h * REDACT_W > 4) rects().push(r); drawRects(); };
      layer.addEventListener('pointerup', endDrag); layer.addEventListener('pointercancel', endDrag);
      showPage().catch((e) => { $('#status', host).textContent = A.errorText(e); });
      $('#go', host).addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
        const marked = Object.keys(x.rects).filter((k) => x.rects[k].length).map(Number).sort((a, b) => a - b);
        if (!marked.length) throw new Error('Bitte zuerst mindestens eine Stelle markieren.');
        const src = await PDFDocument.load(s.bytes, { updateMetadata: false });
        const pdf = await s.preview();
        const out = await PDFDocument.create();
        for (let i = 0; i < s.count; i++) {
          if (!marked.includes(i)) { const [pg] = await out.copyPages(src, [i]); out.addPage(pg); continue; }
          progress('Seite ' + (i + 1) + ' wird geschwärzt');
          await C.nextFrame();
          const page = await pdf.getPage(i + 1), base = page.getViewport({ scale: 1 });
          const scale = Math.min(150 / 72, 4200 / Math.max(base.width, base.height));
          const vp = page.getViewport({ scale });
          const cv = K.makeCanvas(vp.width, vp.height), g = cv.getContext('2d');
          g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
          await page.render({ canvas: cv, canvasContext: g, viewport: vp }).promise;
          g.fillStyle = '#000';
          for (const r of x.rects[i]) g.fillRect(Math.floor(r.x * cv.width) - 1, Math.floor(r.y * cv.height) - 1, Math.ceil(r.w * cv.width) + 2, Math.ceil(r.h * cv.height) + 2);
          const img = await out.embedJpg(new Uint8Array(await (await K.canvasBlob(cv, 'image/jpeg', 0.9)).arrayBuffer()));
          const np = out.addPage([base.width, base.height]);
          np.drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
          K.releaseCanvas(cv); page.cleanup();
        }
        const data = await out.save({ useObjectStreams: true, updateMetadata: false });
        A.dropUrls();
        $('#result').innerHTML = A.receipt({
          rows: [['Geschwärzte Seiten', formatPages(marked)], ['Markierungen', String(total())], ['Ergebnisgröße', fmtSize(data.length)]],
          href: A.blobUrl(data, 'application/pdf'), fileName: outName(s.file, '-geschwaerzt'),
          note: 'Bitte das Ergebnis vor dem Weitergeben durchsehen. Dokumentinformationen und Lesezeichen wurden nicht übernommen.',
        });
      }));
    },
  });
  const formatPages = (idx) => C.formatRanges(idx);

  // =====================================================================
  // PDF zu Bildern
  // =====================================================================
  singlePdfTool({ id: 'pdf-zu-bildern', group: G_CONVERT, label: 'PDF zu Bildern', blurb: 'Seiten einer PDF als PNG oder JPG speichern.', keywords: 'jpg png exportieren umwandeln grafik foto screenshot seiten als bild' }, {
    hint: 'Alle Seiten oder eine Auswahl werden als einzelne Bilddateien ausgegeben, bei mehreren Seiten als ZIP.',
    body(s, host) {
      const x = s.x;
      Object.assign(x, { fmt: 'image/png', dpi: '150', range: '' });
      host.innerHTML = `
        <div class="frow-grid">${frow('Format', select('fmt', [['image/png', 'PNG, verlustfrei'], ['image/jpeg', 'JPG, kleiner']], x.fmt))}${frow('Auflösung', select('dpi', [['100', '100 dpi, Bildschirm'], ['150', '150 dpi, Standard'], ['200', '200 dpi, scharf'], ['300', '300 dpi, Druck']], x.dpi))}</div>
        ${frow('Seiten (leer = alle)', '<input class="field field--num" id="range" type="text" inputmode="numeric" placeholder="z. B. 1-3, 5" autocomplete="off">')}
        ${goRow('Bilder erstellen')}`;
      $('#fmt', host).addEventListener('change', (e) => { x.fmt = e.target.value; });
      $('#dpi', host).addEventListener('change', (e) => { x.dpi = e.target.value; });
      $('#range', host).addEventListener('input', (e) => { x.range = e.target.value; });
      $('#go', host).addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
        const idx = x.range.trim() ? C.parseRanges(x.range, s.count) : Array.from({ length: s.count }, (_, i) => i);
        const pdf = await s.preview();
        const ext = x.fmt === 'image/png' ? '.png' : '.jpg', width = String(s.count).length, stem = baseName(s.file.name);
        const files = [];
        let maxEdge = 0;
        for (let k = 0; k < idx.length; k++) {
          progress(`Seite ${idx[k] + 1} (${k + 1} von ${idx.length})`);
          await C.nextFrame();
          const page = await pdf.getPage(idx[k] + 1), base = page.getViewport({ scale: 1 });
          const scale = Math.min(+x.dpi / 72, 7000 / Math.max(base.width, base.height));
          const vp = page.getViewport({ scale });
          const cv = K.makeCanvas(vp.width, vp.height), g = cv.getContext('2d');
          g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
          await page.render({ canvas: cv, canvasContext: g, viewport: vp }).promise;
          maxEdge = Math.max(maxEdge, cv.width, cv.height);
          files.push({ name: `${stem}-seite-${String(idx[k] + 1).padStart(width, '0')}${ext}`, data: await K.canvasBlob(cv, x.fmt, 0.92) });
          K.releaseCanvas(cv); page.cleanup();
        }
        A.dropUrls();
        const single = files.length === 1;
        const blob = single ? files[0].data : await K.zip(files);
        $('#result').innerHTML = A.receipt({
          rows: [['Bilder', String(files.length)], ['Größe pro Bild', maxEdge + ' px an der längsten Seite'], ['Ergebnisgröße', fmtSize(blob.size)]],
          href: A.blobUrl(blob), fileName: single ? files[0].name : stem + '-bilder.zip',
        });
      }));
    },
  });

  // =====================================================================
  // Bilder zu PDF
  // =====================================================================
  const imgPdf = { ...K.newImageState(), size: 'a4', margin: '10', quality: 'standard' };
  const IMG_PDF = { id: 'bilder-zu-pdf', group: G_CONVERT, label: 'Bilder zu PDF', blurb: 'Fotos und Scans in gewählter Reihenfolge zu einer PDF zusammenfassen.', keywords: 'jpg png foto scan bild pdf erstellen drucken', render: renderImgPdf };
  function renderImgPdf() {
    A.dropUrls();
    const s = imgPdf, v = A.view;
    const bind = () => A.bindDrop($('#drop'), (f) => { K.addImages(s, f); renderImgPdf(); }, K.isImage, 'Bitte Bilder ablegen (PNG, JPG, WebP, BMP, GIF).');
    if (!s.items.length) {
      v.innerHTML = A.head(IMG_PDF) + A.dropzone('drop', { multiple: true, label: 'Bilder auswählen', hint: 'PNG, JPG, WebP · oder hierher ziehen', accept: K.IMAGE_ACCEPT }) +
        '<p class="fineprint">Jedes Bild wird eine Seite. Fotos vom Handy werden richtig herum gedreht.</p>';
      bind(); return;
    }
    v.innerHTML = A.head(IMG_PDF) + K.imageListHtml(s) + A.dropzone('drop', { multiple: true, label: 'Weitere Bilder hinzufügen', accept: K.IMAGE_ACCEPT }) + `
      <div class="frow-grid">
        ${frow('Seitengröße', select('size', [['a4', 'A4, Bild eingepasst'], ['fit', 'Passend zum Bild']], s.size))}
        ${frow('Rand', select('margin', [['0', 'Ohne Rand'], ['10', '10 mm'], ['20', '20 mm']], s.margin))}
        ${frow('Qualität', select('quality', [['hoch', 'Hoch, große Datei'], ['standard', 'Standard'], ['klein', 'Klein']], s.quality))}
      </div>${goRow('PDF erstellen')}`;
    bind();
    K.bindImageList(s, renderImgPdf);
    ['size', 'margin', 'quality'].forEach((k) => $('#' + k).addEventListener('change', (e) => { s[k] = e.target.value; }));
    $('#go').addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
      const Q = { hoch: [0, 0.92], standard: [2400, 0.8], klein: [1500, 0.65] }[s.quality];
      const out = await PDFDocument.create();
      const m = (+s.margin) * 72 / 25.4;
      for (let i = 0; i < s.items.length; i++) {
        progress(`Bild ${i + 1} von ${s.items.length}`);
        await C.nextFrame();
        const cv = await K.imageToCanvas(s.items[i].file, { maxEdge: Q[0] });
        const img = await out.embedJpg(new Uint8Array(await (await K.canvasBlob(cv, 'image/jpeg', Q[1])).arrayBuffer()));
        const iw = img.width, ih = img.height;
        let pw, ph, w, h;
        if (s.size === 'fit') { const k = 72 / 96; pw = iw * k + 2 * m; ph = ih * k + 2 * m; w = iw * k; h = ih * k; }
        else {
          [pw, ph] = iw > ih ? [841.89, 595.28] : [595.28, 841.89];
          const k = Math.min((pw - 2 * m) / iw, (ph - 2 * m) / ih); w = iw * k; h = ih * k;
        }
        const pg = out.addPage([pw, ph]);
        pg.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        K.releaseCanvas(cv);
      }
      const data = await out.save({ useObjectStreams: true });
      A.dropUrls();
      $('#result').innerHTML = A.receipt({
        rows: [['Seiten', String(s.items.length)], ['Eingabe', fmtSize(s.items.reduce((n, it) => n + it.file.size, 0))], ['Ergebnisgröße', fmtSize(data.length)]],
        href: A.blobUrl(data, 'application/pdf'), fileName: (s.items.length === 1 ? K.stem(s.items[0].file.name) : 'bilder') + '.pdf',
      });
    }));
  }
  A.register('tools', IMG_PDF);

  // =====================================================================
  // Bilder verkleinern und umwandeln
  // =====================================================================
  const imgSz = { ...K.newImageState(), edge: '1920', fmt: 'image/jpeg', quality: '0.8' };
  const IMG_SZ = { id: 'bild-verkleinern', group: G_CONVERT, label: 'Bilder verkleinern und umwandeln', blurb: 'Fotos in der Größe anpassen und als JPG, PNG oder WebP speichern.', keywords: 'komprimieren foto bildgröße skalieren konvertieren jpg png webp', render: renderImgSz };
  function renderImgSz() {
    A.dropUrls();
    const s = imgSz, v = A.view;
    const bind = () => A.bindDrop($('#drop'), (f) => { K.addImages(s, f); renderImgSz(); }, K.isImage, 'Bitte Bilder ablegen (PNG, JPG, WebP, BMP, GIF).');
    if (!s.items.length) {
      v.innerHTML = A.head(IMG_SZ) + A.dropzone('drop', { multiple: true, label: 'Bilder auswählen', hint: 'PNG, JPG, WebP · oder hierher ziehen', accept: K.IMAGE_ACCEPT }) +
        '<p class="fineprint">Mehrere Bilder lassen sich in einem Schritt umwandeln und kommen als ZIP zurück. Metadaten wie der Aufnahmeort entfallen dabei.</p>';
      bind(); return;
    }
    const types = [['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']].filter(([t]) => K.supportsType(t));
    v.innerHTML = A.head(IMG_SZ) + K.imageListHtml(s) + A.dropzone('drop', { multiple: true, label: 'Weitere Bilder hinzufügen', accept: K.IMAGE_ACCEPT }) + `
      <div class="frow-grid">
        ${frow('Längste Seite', select('edge', [['0', 'Wie Original'], ['3840', '3840 px'], ['2560', '2560 px'], ['1920', '1920 px, Bildschirm'], ['1280', '1280 px'], ['800', '800 px, E-Mail']], s.edge))}
        ${frow('Format', select('fmt', types, s.fmt))}
        ${frow('Qualität', select('quality', [['0.92', 'Sehr hoch'], ['0.8', 'Gut'], ['0.6', 'Klein']], s.quality), 'Gilt für JPG und WebP.')}
      </div>${goRow('Bilder umwandeln')}`;
    bind();
    K.bindImageList(s, renderImgSz);
    ['edge', 'fmt', 'quality'].forEach((k) => $('#' + k).addEventListener('change', (e) => { s[k] = e.target.value; }));
    $('#go').addEventListener('click', (e) => run(e.currentTarget, $('#status'), async (progress) => {
      const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[s.fmt];
      const used = new Set(), files = [];
      let before = 0, after = 0;
      for (let i = 0; i < s.items.length; i++) {
        progress(`Bild ${i + 1} von ${s.items.length}`);
        await C.nextFrame();
        const f = s.items[i].file;
        const cv = await K.imageToCanvas(f, { maxEdge: +s.edge, background: s.fmt === 'image/png' ? null : '#fff' });
        const blob = await K.canvasBlob(cv, s.fmt, +s.quality);
        K.releaseCanvas(cv);
        before += f.size; after += blob.size;
        files.push({ name: K.uniqueName(K.stem(f.name) + ext, used), data: blob });
      }
      A.dropUrls();
      const single = files.length === 1, blob = single ? files[0].data : await K.zip(files);
      const saved = before ? Math.round((1 - after / before) * 100) : 0;
      $('#result').innerHTML = A.receipt({
        figure: saved > 0 ? '−' + saved + ' %' : '', figureLabel: 'kleiner als zuvor',
        rows: [['Bilder', String(files.length)], ['Vorher', fmtSize(before)], ['Nachher', fmtSize(after)]],
        href: A.blobUrl(blob), fileName: single ? files[0].name : 'bilder.zip',
        note: saved < 0 ? 'Die Bilder sind größer geworden. Eine kleinere Auflösung oder das Format JPG hilft.' : '',
      });
    }));
  }
  A.register('tools', IMG_SZ);

  // =====================================================================
  // PDF vergleichen
  // =====================================================================
  const cmp = { a: null, b: null, result: null, busy: false };
  const CMP = { id: 'vergleichen', group: G_CHECK, label: 'PDFs vergleichen', blurb: 'Zwei Fassungen eines Dokuments nebeneinanderlegen und die Textunterschiede finden.', keywords: 'unterschiede diff änderungen vertrag fassung version abgleichen' , render: renderCmp };

  async function pdfLines(file) {
    const { bytes } = await C.openPlain(file);
    const pdf = await C.openPreview(bytes);
    const lines = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p), tc = await page.getTextContent();
      const rows = [];
      for (const it of tc.items) {
        if (!it.str || !it.str.trim()) continue;
        const y = it.transform[5], h = Math.abs(it.transform[3]) || 10;
        let row = rows.find((r) => Math.abs(r.y - y) < h * 0.4);
        if (!row) rows.push(row = { y, items: [] });
        row.items.push({ x: it.transform[4], s: it.str });
      }
      rows.sort((a, b) => b.y - a.y);
      for (const r of rows) {
        r.items.sort((a, b) => a.x - b.x);
        const text = r.items.map((i) => i.s).join(' ').replace(/\s+/g, ' ').trim();
        if (text) lines.push({ text, page: p });
      }
      page.cleanup();
    }
    const n = pdf.numPages;
    try { pdf.loadingTask?.destroy?.(); } catch { /* geschlossen */ }
    return { lines, pages: n };
  }

  // Myers-Diff über beliebige Listen gleicher Elemente. Liefert [{t:'=', i, j} | {t:'-', i} | {t:'+', j}]
  function diff(a, b, eq = (x, y) => x === y, limit = 4000) {
    let lo = 0;
    while (lo < a.length && lo < b.length && eq(a[lo], b[lo])) lo++;
    let ea = a.length, eb = b.length;
    while (ea > lo && eb > lo && eq(a[ea - 1], b[eb - 1])) { ea--; eb--; }
    const A_ = a.slice(lo, ea), B_ = b.slice(lo, eb), n = A_.length, m = B_.length, max = n + m;
    const head = Array.from({ length: lo }, (_, i) => ({ t: '=', i, j: i }));
    const tail = Array.from({ length: a.length - ea }, (_, k) => ({ t: '=', i: ea + k, j: eb + k }));
    if (!max) return head.concat(tail);
    const off = max + 1, trace = [];
    let v = new Int32Array(2 * max + 3), found = -1;
    for (let d = 0; d <= Math.min(max, limit) && found < 0; d++) {
      trace.push(v.slice());
      for (let k = -d; k <= d; k += 2) {
        let x0 = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1, y0 = x0 - k;
        while (x0 < n && y0 < m && eq(A_[x0], B_[y0])) { x0++; y0++; }
        v[off + k] = x0;
        if (x0 >= n && y0 >= m) { found = d; break; }
      }
    }
    if (found < 0) throw new Error('Die Dokumente unterscheiden sich zu stark für einen Zeilenvergleich.');
    const ops = [];
    let x = n, y = m;
    for (let d = found; d >= 0; d--) {
      const vv = trace[d], k = x - y;
      const prevK = k === -d || (k !== d && vv[off + k - 1] < vv[off + k + 1]) ? k + 1 : k - 1;
      const px = d === 0 ? 0 : vv[off + prevK], py = d === 0 ? 0 : px - prevK;
      while (x > px && y > py) ops.push({ t: '=', i: lo + --x, j: lo + --y });
      if (d > 0) { if (prevK === k + 1) ops.push({ t: '+', j: lo + --y }); else ops.push({ t: '-', i: lo + --x }); }
    }
    ops.reverse();
    return head.concat(ops, tail);
  }

  const wordDiff = (x, y) => {
    const wa = x.split(/(\s+)/), wb = y.split(/(\s+)/);
    const ops = diff(wa, wb, undefined, 800);
    let da = '', db = '';
    for (const o of ops) {
      if (o.t === '=') { da += esc(wa[o.i]); db += esc(wb[o.j]); }
      else if (o.t === '-') da += '<mark>' + esc(wa[o.i]) + '</mark>';
      else db += '<mark>' + esc(wb[o.j]) + '</mark>';
    }
    return [da, db];
  };

  function compare(A_, B_) {
    const norm = (l) => l.text.toLowerCase();
    const ops = diff(A_.lines, B_.lines, (p, q) => norm(p) === norm(q));
    const hunks = [];
    let cur = null, same = 0;
    for (const o of ops) {
      if (o.t === '=') { same++; cur = null; continue; }
      if (!cur) hunks.push(cur = { del: [], ins: [] });
      (o.t === '-' ? cur.del : cur.ins).push(o.t === '-' ? A_.lines[o.i] : B_.lines[o.j]);
    }
    return { hunks, same, removed: hunks.reduce((n, h) => n + h.del.length, 0), added: hunks.reduce((n, h) => n + h.ins.length, 0) };
  }

  function hunkHtml(h) {
    const pa = h.del[0]?.page, pb = h.ins[0]?.page;
    const where = pa && pb ? `Seite ${pa} / Seite ${pb}` : pa ? `Seite ${pa} (Fassung A)` : `Seite ${pb} (Fassung B)`;
    let delHtml = h.del.map((l) => esc(l.text)), insHtml = h.ins.map((l) => esc(l.text));
    const pairs = Math.min(h.del.length, h.ins.length, 12);
    for (let k = 0; k < pairs; k++) { [delHtml[k], insHtml[k]] = wordDiff(h.del[k].text, h.ins[k].text); }
    return `<li class="cmp__hunk"><p class="cmp__where num">${esc(where)}</p>
      ${delHtml.map((t) => `<p class="cmp__del"><span class="cmp__sign" aria-label="Entfernt">−</span>${t}</p>`).join('')}
      ${insHtml.map((t) => `<p class="cmp__ins"><span class="cmp__sign" aria-label="Hinzugefügt">+</span>${t}</p>`).join('')}</li>`;
  }

  function cmpText(r) {
    return r.hunks.map((h) => {
      const pa = h.del[0]?.page, pb = h.ins[0]?.page;
      return `[${pa ? 'A S.' + pa : ''}${pa && pb ? ' / ' : ''}${pb ? 'B S.' + pb : ''}]\n` + h.del.map((l) => '− ' + l.text).concat(h.ins.map((l) => '+ ' + l.text)).join('\n');
    }).join('\n\n');
  }

  async function loadCmp(which, file) {
    cmp[which] = { file, data: null, error: null };
    cmp.result = null;
    renderCmp();
    try { cmp[which].data = await pdfLines(file); }
    catch (e) { cmp[which].error = e instanceof C.PasswordNeeded ? NEEDS_UNLOCK : A.errorText(e); }
    if (cmp[which].file === file && A.isCurrent(CMP.id)) renderCmp();
    maybeCompare();
  }
  function maybeCompare() {
    const { a, b } = cmp;
    if (!a?.data || !b?.data || cmp.result) return;
    try { cmp.result = { ...compare(a.data, b.data) }; }
    catch (e) { cmp.result = { error: e.message }; }
    if (A.isCurrent(CMP.id)) renderCmp();
  }

  function renderCmp() {
    const v = A.view;
    const slot = (which, title) => {
      const x = cmp[which];
      if (!x) return `<div class="cmp__slot"><p class="cmp__title">${title}</p>${A.dropzone('drop-' + which, { label: 'PDF auswählen' })}</div>`;
      const meta = x.error ? `<span class="is-error">${esc(x.error)}</span>` : x.data ? `<span class="num">${pages(x.data.pages)} · ${x.data.lines.length.toLocaleString('de-DE')} Zeilen</span>` : '<span>wird gelesen …</span>';
      return `<div class="cmp__slot"><p class="cmp__title">${title}</p><div class="filecard"><div class="filecard__name">${esc(x.file.name)}</div><div class="filecard__meta">${meta}</div><button class="btn btn--bare" type="button" data-reset="${which}">Andere Datei</button></div></div>`;
    };
    const r = cmp.result;
    let out = '';
    if (r && r.error) out = `<p class="status is-error">${esc(r.error)}</p>`;
    else if (r) {
      const empty = !cmp.a.data.lines.length || !cmp.b.data.lines.length;
      const shown = r.hunks.slice(0, 200);
      out = empty ? '<p class="status is-error">Eine der Dateien enthält keinen auslesbaren Text, vermutlich ein Scan. Bitte zuerst mit „Text aus PDF“ erkennen lassen.</p>' : `
        <section class="receipt" aria-label="Ergebnis"><p class="receipt__figure"><span class="figure">${r.hunks.length}</span><span>${r.hunks.length === 1 ? 'Stelle unterscheidet sich' : 'Stellen unterscheiden sich'}</span></p>
          <dl class="receipt__rows"><div><dt>Entfernte Zeilen (A)</dt><dd class="num">${r.removed}</dd></div><div><dt>Neue Zeilen (B)</dt><dd class="num">${r.added}</dd></div><div><dt>Unveränderte Zeilen</dt><dd class="num">${r.same}</dd></div></dl>
          <p class="receipt__note">Verglichen wird der Text, nicht Aussehen oder Bilder. ${r.hunks.length ? '' : 'Im Text gibt es keinen Unterschied.'}</p>
          ${r.hunks.length ? '<div class="receipt__actions"><button class="btn btn--quiet" type="button" id="copy">Unterschiede kopieren</button></div>' : ''}</section>
        ${r.hunks.length ? `<ol class="cmp">${shown.map(hunkHtml).join('')}</ol>${r.hunks.length > shown.length ? `<p class="fineprint">Angezeigt sind die ersten ${shown.length} Stellen. „Unterschiede kopieren“ enthält alle.</p>` : ''}` : ''}`;
    }
    v.innerHTML = A.head(CMP) + `<div class="cmp__slots">${slot('a', 'Fassung A (alt)')}${slot('b', 'Fassung B (neu)')}</div>` + out +
      (!cmp.a && !cmp.b ? '<p class="fineprint">Der Vergleich läuft automatisch, sobald beide Dateien da sind. Zeilen, die nur anders umbrochen sind, gelten als Änderung.</p>' : '');
    ['a', 'b'].forEach((w) => {
      if (!cmp[w]) A.bindDrop($('#drop-' + w), (f) => loadCmp(w, f[0]));
    });
    $$('[data-reset]').forEach((b) => b.addEventListener('click', () => { cmp[b.dataset.reset] = null; cmp.result = null; renderCmp(); }));
    $('#copy')?.addEventListener('click', async () => {
      const t = cmpText(cmp.result);
      try { await navigator.clipboard.writeText(t); A.toast('Unterschiede kopiert.'); } catch { A.toast('Kopieren hat nicht geklappt.'); }
    });
  }
  A.register('tools', CMP);
  window.ArbeitsplatzDiff = { diff };
})();

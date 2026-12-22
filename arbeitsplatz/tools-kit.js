// Gemeinsame Hilfen für die Tools: Seitenvorschauen, Bildlisten, Bilder lesen und schreiben, ZIP
(function () {
  'use strict';
  const A = window.Arbeitsplatz, C = window.PdfCore;
  const { $, $$, esc, fmtSize } = A;

  const IMAGE_RE = /^image\/(png|jpe?g|webp|bmp|gif)$/i;
  const IMAGE_EXT = /\.(png|jpe?g|webp|bmp|gif)$/i;
  const isImage = (f) => IMAGE_RE.test(f.type) || IMAGE_EXT.test(f.name);
  const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,image/bmp,image/gif';

  // Zeichnet Vorschauen, sobald sie sichtbar werden. entries: [{ canvas, pageNo }]. stale() beendet die Arbeit, wenn die Ansicht gewechselt hat.
  function lazyThumbs(pdf, entries, cssWidth, { stale = () => false, onDrawn } = {}) {
    const queue = [];
    let running = 0;
    const pump = () => {
      while (running < 2 && queue.length) {
        const e = queue.shift();
        if (stale()) return;
        running++;
        C.renderThumb(pdf, e.pageNo, e.canvas, cssWidth).catch(() => {}).finally(() => { onDrawn?.(e); running--; pump(); });
      }
    };
    const io = new IntersectionObserver((list) => {
      for (const en of list) {
        if (!en.isIntersecting) continue;
        io.unobserve(en.target);
        const e = entries.find((x) => x.canvas === en.target);
        if (e && !stale() && document.contains(en.target)) { queue.push(e); pump(); }
      }
    }, { rootMargin: '400px 0px' });
    entries.forEach((e) => io.observe(e.canvas));
    return () => io.disconnect();
  }

  // ---------- Bildliste (Reihenfolge, Entfernen) ----------
  function newImageState() { return { items: [], nextId: 1 }; }
  function addImages(state, files) {
    for (const f of files) state.items.push({ id: state.nextId++, file: f, url: URL.createObjectURL(f) });
  }
  function imageListHtml(state) {
    return `<ol class="imglist">${state.items.map((it, i) => `<li class="imglist__item" data-id="${it.id}">
        <img src="${it.url}" alt="" loading="lazy">
        <span class="imglist__no num">${i + 1}</span>
        <span class="imglist__name">${esc(it.file.name)}</span>
        <span class="imglist__meta num" data-meta>${fmtSize(it.file.size)}</span>
        <span class="stack__tools">
          <button class="btn btn--bare" type="button" data-move="-1" aria-label="${esc(it.file.name)} nach oben"${i === 0 ? ' disabled' : ''}>↑</button>
          <button class="btn btn--bare" type="button" data-move="1" aria-label="${esc(it.file.name)} nach unten"${i === state.items.length - 1 ? ' disabled' : ''}>↓</button>
          <button class="btn btn--bare" type="button" data-remove aria-label="${esc(it.file.name)} entfernen">Entfernen</button>
        </span></li>`).join('')}</ol>`;
  }
  function bindImageList(state, redraw) {
    $$('.imglist__item').forEach((li) => {
      const id = +li.dataset.id;
      const idx = () => state.items.findIndex((x) => x.id === id);
      $$('[data-move]', li).forEach((b) => b.addEventListener('click', () => {
        const i = idx(), j = i + +b.dataset.move;
        [state.items[i], state.items[j]] = [state.items[j], state.items[i]];
        redraw();
        $(`.imglist__item[data-id="${id}"] [data-move="${b.dataset.move}"]`)?.focus();
      }));
      $('[data-remove]', li).addEventListener('click', () => {
        const [gone] = state.items.splice(idx(), 1);
        URL.revokeObjectURL(gone.url);
        redraw();
      });
    });
  }

  // ---------- Bilder ----------
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return c;
  }
  // Liest ein Bild mit richtiger Drehung (EXIF). maxEdge = 0: Originalgröße. Fläche wird weiß hinterlegt, wenn background gesetzt ist.
  async function imageToCanvas(file, { maxEdge = 0, background = '#fff' } = {}) {
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch { throw new Error('„' + file.name + '“ lässt sich nicht als Bild lesen.'); }
    const long = Math.max(bmp.width, bmp.height);
    const scale = maxEdge && long > maxEdge ? maxEdge / long : 1;
    const c = makeCanvas(bmp.width * scale, bmp.height * scale);
    const g = c.getContext('2d');
    if (background) { g.fillStyle = background; g.fillRect(0, 0, c.width, c.height); }
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, c.width, c.height);
    const sourceSize = [bmp.width, bmp.height];
    bmp.close?.();
    return Object.assign(c, { sourceSize });
  }
  function canvasBlob(canvas, type, quality) {
    return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Das Bild konnte nicht geschrieben werden.'))), type, quality));
  }
  function releaseCanvas(c) { c.width = c.height = 0; }
  function supportsType(type) {
    const c = makeCanvas(1, 1);
    return c.toDataURL(type).startsWith('data:' + type);
  }

  // ---------- ZIP ----------
  async function zip(files) {
    const z = new JSZip();
    for (const f of files) z.file(f.name, f.data);
    return z.generateAsync({ type: 'blob', compression: 'STORE' });
  }
  function uniqueName(name, used) {
    if (!used.has(name)) { used.add(name); return name; }
    const dot = name.lastIndexOf('.');
    const stem = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : '';
    for (let i = 2; ; i++) { const n = stem + '-' + i + ext; if (!used.has(n)) { used.add(n); return n; } }
  }
  const stem = (name) => name.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'datei';

  window.ToolKit = { IMAGE_ACCEPT, isImage, IMAGE_EXT, lazyThumbs, newImageState, addImages, imageListHtml, bindImageList, makeCanvas, imageToCanvas, canvasBlob, releaseCanvas, supportsType, zip, uniqueName, stem };
})();

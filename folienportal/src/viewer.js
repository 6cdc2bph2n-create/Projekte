// Renders PDF pages with pdf.js: lazy thumbnails and a full-screen presenter.
import * as pdfjs from 'pdfjs-dist/build/pdf.mjs';

let workerReady = false;
function setupWorker() {
  if (workerReady) return;
  const src = document.getElementById('pdf-worker')?.textContent;
  if (src) {
    const code = src.replace(/<\\\/script/gi, '</script').replace(/<\\!--/g, '<!--');
    // workerSrc (not workerPort): every document gets its own worker, so closing one never breaks another
    pdfjs.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  } else {
    pdfjs.GlobalWorkerOptions.workerSrc = './pdf.worker.min.mjs'; // dev server
  }
  workerReady = true;
}

export async function openPdf(buf) {
  setupWorker();
  // pdf.js transfers the buffer to the worker; pass a copy so the cached original stays usable
  return pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise;
}

/** Renders one page into a canvas that fits width × height CSS pixels. */
export async function renderPage(doc, pageNo, width, height, canvas = document.createElement('canvas')) {
  const page = await doc.getPage(pageNo);
  const base = page.getViewport({ scale: 1 });
  const scale = Math.min(width / base.width, height / base.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vp = page.getViewport({ scale: scale * dpr });
  canvas.width = Math.floor(vp.width);
  canvas.height = Math.floor(vp.height);
  canvas.style.width = Math.floor(vp.width / dpr) + 'px';
  canvas.style.height = Math.floor(vp.height / dpr) + 'px';
  await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
  page.cleanup();
  return canvas;
}

/** Fills .thumb elements (data-page) with rendered pages as they scroll into view. */
export function lazyThumbs(doc, root, width = 320) {
  const queue = [];
  let busy = false;
  const pump = async () => {
    if (busy) return;
    busy = true;
    while (queue.length) {
      const el = queue.shift();
      if (el.dataset.rendered) continue;
      el.dataset.rendered = '1';
      try {
        const c = await renderPage(doc, Number(el.dataset.page), width, width * 0.75);
        c.setAttribute('aria-hidden', 'true');
        el.replaceChildren(c);
      } catch (e) {
        el.dataset.rendered = '';
        console.warn(e);
      }
    }
    busy = false;
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { queue.push(e.target); io.unobserve(e.target); }
    }
    pump();
  }, { rootMargin: '600px 0px' });
  root.querySelectorAll('.thumb[data-page]').forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/**
 * Full-screen presenter.
 * @param {{doc, slides:{no,title,page}[], start:number, onClose:Function}} opts — slides already filtered to those with a page
 */
export function present({ doc, slides, start = 0, onClose }) {
  const root = document.getElementById('presenter');
  const stage = root.querySelector('.presenter__stage');
  const counter = root.querySelector('[data-counter]');
  const title = root.querySelector('[data-title]');
  const jump = root.querySelector('[data-jump]');
  let i = Math.max(0, Math.min(start, slides.length - 1));
  let typed = '';
  let typedTimer;
  const cache = new Map(); // `${page}@${w}x${h}` -> canvas
  let token = 0;

  const size = () => {
    const cs = getComputedStyle(stage);
    return [stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)];
  };
  const key = (p) => { const [w, h] = size(); return `${p}@${w}x${h}`; };
  const get = (idx) => {
    const p = slides[idx].page;
    const k = key(p);
    if (!cache.has(k)) {
      const [w, h] = size();
      cache.set(k, renderPage(doc, p, w, h));
      if (cache.size > 8) cache.delete(cache.keys().next().value);
    }
    return cache.get(k);
  };

  async function show() {
    const my = ++token;
    const s = slides[i];
    counter.textContent = `${i + 1} / ${slides.length}`;
    title.textContent = `Folie ${s.no}${s.title ? ' · ' + s.title : ''}`;
    root.setAttribute('aria-label', `Folie ${s.no} von ${slides.length}: ${s.title}`);
    const canvas = await get(i);
    if (my !== token) return;
    canvas.className = 'presenter__slide';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', s.title || `Folie ${s.no}`);
    stage.replaceChildren(canvas);
    for (const n of [i + 1, i - 1]) if (n >= 0 && n < slides.length) get(n);
  }

  const go = (n) => { const next = Math.max(0, Math.min(n, slides.length - 1)); if (next !== i) { i = next; show(); } };

  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n'].includes(k) && !(k === 'Enter' && typed)) { e.preventDefault(); go(i + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace', 'p'].includes(k)) { e.preventDefault(); go(i - 1); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
    else if (k === 'Escape') { e.preventDefault(); close(); }
    else if (k === 'f' || k === 'F') { e.preventDefault(); toggleFull(); }
    else if (/^\d$/.test(k)) {
      typed += k;
      jump.textContent = `Gehe zu Folie ${typed} …`;
      jump.hidden = false;
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => { typed = ''; jump.hidden = true; }, 2500);
    }
    if (k === 'Enter' && typed) {
      e.preventDefault();
      const no = Number(typed);
      const idx = slides.findIndex((s) => s.no === no);
      typed = '';
      jump.hidden = true;
      if (idx >= 0) go(idx);
    }
  }

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else root.requestFullscreen?.().catch(() => {});
  }

  let resizeTimer;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { cache.clear(); show(); }, 120); };
  const onClick = (e) => {
    const btn = e.target.closest('[data-act]');
    if (btn) {
      const act = btn.dataset.act;
      if (act === 'next') go(i + 1);
      if (act === 'prev') go(i - 1);
      if (act === 'close') close();
      if (act === 'full') toggleFull();
      return;
    }
    if (e.target.closest('.presenter__stage')) {
      const r = stage.getBoundingClientRect();
      go(e.clientX - r.left < r.width / 3 ? i - 1 : i + 1);
    }
  };
  let idleTimer;
  const onMove = () => {
    root.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => root.classList.add('is-idle'), 2500);
  };

  function close() {
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    root.removeEventListener('click', onClick);
    root.removeEventListener('mousemove', onMove);
    clearTimeout(idleTimer);
    if (document.fullscreenElement) document.exitFullscreen?.();
    root.hidden = true;
    document.body.classList.remove('is-presenting');
    stage.replaceChildren();
    onClose?.(slides[i]);
  }

  root.hidden = false;
  document.body.classList.add('is-presenting');
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  root.addEventListener('click', onClick);
  root.addEventListener('mousemove', onMove);
  onMove();
  root.focus();
  root.requestFullscreen?.().catch(() => {});
  show();
  return { close, go };
}

/** Releases a document opened with openPdf. */
export function closePdf(doc) {
  return doc ? doc.loadingTask.destroy().catch(() => {}) : Promise.resolve();
}

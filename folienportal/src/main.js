import JSZip from 'jszip';
import { readDeck, keepSlides, parseRange } from './pptx.js';
import { mapPages, latest, nextVersion } from './manifest.js';
import { openPdf, closePdf, lazyThumbs, renderPage, present } from './viewer.js';
import { FileCache } from './idb.js';
import { DemoStore } from './store-demo.js';

const $ = (id) => document.getElementById(id);
const cfg = window.FOLIENPORTAL_CONFIG || {};
const params = new URLSearchParams(location.search);
const isDemo = params.has('demo') || !cfg.clientId;

const state = {
  store: null,
  isAdmin: false,
  manifest: null,
  version: null, // manifest entry on screen
  doc: null, // pdf.js document
  slides: [], // slides of the version that have a PDF page
  selected: new Set(), // slide numbers
  lastClicked: null,
  stopThumbs: null,
  draft: { pptx: null, pdf: null, slides: null, pages: null, mapped: null },
  published: null,
  recipients: null,
};

// ---------- small helpers
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmtDate = (iso) => new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtDateTime = (iso) => new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fmtSize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const deckTitle = (v) => cfg.title || v?.slides?.[0]?.title || 'Präsentation';
const safeName = (s) => s.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 60) || 'Praesentation';

function status(text, isError = false) {
  const el = $('status');
  el.textContent = text || '';
  el.classList.toggle('is-error', isError);
}

let toastTimer;
function toast(text, isError = false) {
  const t = $('toast');
  t.textContent = text;
  t.classList.toggle('is-error', isError);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, isError ? 9000 : 4000);
}

function showState(html) {
  const el = $('state');
  el.innerHTML = html;
  el.hidden = false;
}

function saveBlob(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

async function busy(btn, fn) {
  if (btn.getAttribute('aria-busy') === 'true') return;
  btn.setAttribute('aria-busy', 'true');
  btn.disabled = true;
  btn.insertAdjacentHTML('afterbegin', '<span class="spinner" aria-hidden="true"></span>');
  try { return await fn(); } finally {
    btn.querySelector('.spinner')?.remove();
    btn.removeAttribute('aria-busy');
    btn.disabled = false;
  }
}

// ---------- files with cache
const cache = new FileCache(isDemo ? 'demo' : new URL(cfg.siteUrl || 'https://x').host + '-' + (cfg.library || ''));

async function getFile(version, kind) {
  const hit = await cache.get(version.version, kind);
  if (hit) return hit;
  status(kind === 'pdf' ? 'Präsentation wird geladen …' : 'PowerPoint wird geladen …');
  const buf = await state.store.file(version.version, kind);
  const keep = [latest(state.manifest).version, version.version];
  await cache.put(version.version, kind, buf, keep);
  status('');
  return buf;
}

// ---------- start
async function start() {
  if (isDemo) {
    state.store = new DemoStore();
    $('demo-switch').hidden = false;
    $('demo-role').value = state.store.isAdmin ? 'admin' : 'user';
    $('demo-role').addEventListener('change', (e) => state.store.setRole(e.target.value === 'admin'));
    return boot(false);
  }
  if (location.protocol === 'file:') {
    $('deck-title').textContent = 'Bitte über den Starter öffnen';
    showState(`<p>Die Anmeldung bei Microsoft funktioniert nicht, wenn die Datei direkt aus dem Explorer geöffnet wird. Starte das Portal mit <strong>Folienportal-starten.cmd</strong>; es öffnet sich dann unter <span class="num">http://localhost:8765</span>.</p>
      <p><a class="link" href="?demo=1">Ohne Anmeldung im Demo-Modus ausprobieren</a></p>`);
    return;
  }
  const { handlePopupReturn } = await import('./auth.js');
  if (await handlePopupReturn()) return; // this window is the login popup
  const { SharePointStore } = await import('./store-sharepoint.js');
  state.store = new SharePointStore(cfg);
  return boot(false);
}

async function boot(interactive) {
  try {
    const session = await state.store.init({ interactive });
    if (!session) {
      $('deck-title').textContent = 'Anmelden';
      showState(`<p>Melde dich mit deinem Microsoft-365-Konto an, um die Präsentation zu sehen.</p>
        <p><button class="btn" type="button" id="login">Mit Microsoft anmelden</button></p>`);
      $('login').addEventListener('click', () => boot(true));
      return;
    }
    state.isAdmin = session.isAdmin;
    $('who').textContent = session.user.name;
    $('who').title = session.user.email + (state.isAdmin ? ' · Admin' : ' · Leserecht');
    $('tabs').hidden = !state.isAdmin;
    await loadManifest();
    route();
  } catch (e) {
    console.error(e);
    $('deck-title').textContent = 'Verbindung fehlgeschlagen';
    showState(`<p class="is-error">${esc(e.message)}</p><p><button class="btn btn--quiet" type="button" id="retry">Erneut versuchen</button></p>`);
    $('retry').addEventListener('click', () => boot(true));
  }
}

async function loadManifest() {
  const { data } = await state.store.manifest();
  state.manifest = data;
  renderVersionMenu();
  renderHistory();
  $('next-version').textContent = nextVersion(data);
}

// ---------- routing between "Folien" and "Verwaltung"
function route() {
  const tab = location.hash === '#verwaltung' && state.isAdmin ? 'verwaltung' : 'folien';
  $('view-folien').hidden = tab !== 'folien';
  $('view-verwaltung').hidden = tab !== 'verwaltung';
  document.querySelectorAll('#tabs a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.tab === tab));
  document.querySelectorAll('#tabs a').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); });
  $('selbar').hidden = tab !== 'folien' || state.selected.size === 0;
  if (tab === 'folien' && !state.version) showVersion(pickVersion());
}
window.addEventListener('hashchange', route);
$('wordmark').addEventListener('click', (e) => { e.preventDefault(); location.hash = '#folien'; });

function pickVersion() {
  const wanted = Number(params.get('v'));
  return state.manifest.versions.find((v) => v.version === wanted) || latest(state.manifest);
}

// ---------- version menu, banner
function renderVersionMenu() {
  const list = $('version-list');
  const vs = [...state.manifest.versions].sort((a, b) => b.version - a.version);
  $('version-menu').hidden = vs.length === 0;
  const newest = vs[0]?.version;
  const shown = state.version?.version ?? newest;
  if (shown) $('version-label').textContent = `Version ${shown}${shown === newest ? '' : ' (älter)'}`;
  list.innerHTML = vs.map((v) => `<li><button type="button" data-version="${v.version}">
      <span>Version ${v.version}${v.version === newest ? ' · aktuell' : ''}</span><small>${fmtDate(v.publishedAt)}</small></button></li>`).join('');
}

$('version-toggle').addEventListener('click', () => {
  const open = $('version-list').hidden;
  $('version-list').hidden = !open;
  $('version-toggle').setAttribute('aria-expanded', String(open));
});
$('version-list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-version]');
  if (!b) return;
  $('version-list').hidden = true;
  $('version-toggle').setAttribute('aria-expanded', 'false');
  showVersion(state.manifest.versions.find((v) => v.version === Number(b.dataset.version)));
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('#version-menu')) { $('version-list').hidden = true; $('version-toggle').setAttribute('aria-expanded', 'false'); }
});

const seenKey = () => 'folienportal-seen-' + (isDemo ? 'demo' : cfg.siteUrl + cfg.library);
function renderBanner() {
  const v = latest(state.manifest);
  const seen = Number(localStorage.getItem(seenKey()) || 0);
  if (!v || v.version <= seen) { $('banner').hidden = true; return; }
  $('banner-title').textContent = seen ? `Neu: Version ${v.version} vom ${fmtDate(v.publishedAt)}.` : `Aktuell ist Version ${v.version} vom ${fmtDate(v.publishedAt)}.`;
  $('banner-note').textContent = v.note || '';
  $('banner').hidden = false;
}
$('banner-close').addEventListener('click', () => {
  localStorage.setItem(seenKey(), String(latest(state.manifest).version));
  $('banner').hidden = true;
});

// ---------- slides view
async function showVersion(v) {
  state.stopThumbs?.();
  state.selected.clear();
  updateSelection();
  $('grid').innerHTML = '';
  $('toolbar').hidden = true;
  $('download-original').disabled = true;
  $('present-all').disabled = true;
  renderBanner();
  if (!v) {
    state.version = null;
    $('deck-title').textContent = 'Noch keine Präsentation veröffentlicht';
    $('deck-meta').textContent = '';
    showState(state.isAdmin
      ? '<p>Lade unter <a class="link" href="#verwaltung">Verwaltung</a> die erste Version hoch. Danach sehen alle User sie hier.</p>'
      : '<p>Sobald ein Admin die Präsentation veröffentlicht, erscheint sie hier. Du bekommst dann eine E-Mail und eine Nachricht im Teams-Kanal.</p>');
    return;
  }
  state.version = v;
  const isLatest = v.version === latest(state.manifest).version;
  $('version-label').textContent = `Version ${v.version}${isLatest ? '' : ' (älter)'}`;
  $('deck-title').textContent = deckTitle(v);
  $('deck-meta').textContent = `Version ${v.version} · ${fmtDateTime(v.publishedAt)} · ${v.publishedBy?.name || ''}`;
  showState('<span class="skel skel--title"></span><span class="skel"></span><span class="skel skel--short"></span><p class="hint">Präsentation wird geladen …</p>');
  try {
    const buf = await getFile(v, 'pdf');
    closePdf(state.doc);
    state.doc = await openPdf(buf);
  } catch (e) {
    console.error(e);
    showState(`<p class="is-error">Die Präsentation ließ sich nicht laden: ${esc(e.message)}</p>`);
    return;
  }
  state.slides = v.slides.filter((s) => s.page);
  $('state').hidden = true;
  $('toolbar').hidden = false;
  $('download-original').disabled = false;
  $('present-all').disabled = false;
  renderGrid();
}

function renderGrid() {
  const q = $('search').value.trim().toLowerCase();
  const items = state.slides.filter((s) => !q || s.title.toLowerCase().includes(q) || String(s.no) === q);
  $('grid').innerHTML = items.map((s) => `
    <li class="card${state.selected.has(s.no) ? ' is-selected' : ''}" data-no="${s.no}">
      <button type="button" class="card__open" aria-label="Folie ${s.no} präsentieren: ${esc(s.title)}">
        <span class="thumb" data-page="${s.page}"><span class="thumb__ph"></span></span>
      </button>
      <label class="card__foot">
        <input type="checkbox" class="card__chk" ${state.selected.has(s.no) ? 'checked' : ''} aria-label="Folie ${s.no} auswählen">
        <span class="num card__no">${s.no}</span>
        <span class="card__title">${esc(s.title || 'Ohne Titel')}${s.hidden ? ' <em>(ausgeblendet)</em>' : ''}</span>
      </label>
    </li>`).join('') || '<li class="empty">Keine Folie passt zur Suche.</li>';
  state.stopThumbs?.();
  state.stopThumbs = lazyThumbs(state.doc, $('grid'));
}

$('search').addEventListener('input', renderGrid);

$('grid').addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  const no = Number(card.dataset.no);
  if (e.target.closest('.card__open')) {
    if (e.shiftKey || e.ctrlKey || e.metaKey) { toggle(no, e.shiftKey); return; }
    startPresenting(state.slides, state.slides.findIndex((s) => s.no === no));
  }
});
$('grid').addEventListener('change', (e) => {
  if (!e.target.classList.contains('card__chk')) return;
  const no = Number(e.target.closest('.card').dataset.no);
  toggle(no, e.shiftKey || shiftDown, e.target.checked);
});
let shiftDown = false;
document.addEventListener('keydown', (e) => { if (e.key === 'Shift') shiftDown = true; });
document.addEventListener('keyup', (e) => { if (e.key === 'Shift') shiftDown = false; });
$('grid').addEventListener('pointerdown', (e) => { shiftDown = e.shiftKey; });

function toggle(no, range, force) {
  const on = force ?? !state.selected.has(no);
  if (range && state.lastClicked != null) {
    const nos = state.slides.map((s) => s.no);
    const [a, b] = [nos.indexOf(state.lastClicked), nos.indexOf(no)].sort((x, y) => x - y);
    for (const n of nos.slice(a, b + 1)) on ? state.selected.add(n) : state.selected.delete(n);
  } else {
    on ? state.selected.add(no) : state.selected.delete(no);
  }
  state.lastClicked = no;
  updateSelection();
}

function updateSelection() {
  const n = state.selected.size;
  $('sel-count').textContent = n;
  $('sel-word').textContent = n === 1 ? 'Folie' : 'Folien';
  $('selbar').hidden = n === 0 || $('view-folien').hidden;
  document.querySelectorAll('#grid .card').forEach((c) => {
    const on = state.selected.has(Number(c.dataset.no));
    c.classList.toggle('is-selected', on);
    c.querySelector('.card__chk').checked = on;
  });
}

$('select-all').addEventListener('click', () => { state.slides.forEach((s) => state.selected.add(s.no)); updateSelection(); });
$('select-none').addEventListener('click', () => { state.selected.clear(); updateSelection(); });
$('sel-clear').addEventListener('click', () => { state.selected.clear(); updateSelection(); });

$('range-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const max = state.version.slides.length;
  const { numbers, error } = parseRange($('range').value, max);
  $('range-help').textContent = error || '';
  $('range-help').classList.toggle('is-error', !!error);
  $('range').setAttribute('aria-invalid', String(!!error));
  if (error) return;
  const available = new Set(state.slides.map((s) => s.no));
  const skipped = numbers.filter((n) => !available.has(n));
  state.selected = new Set(numbers.filter((n) => available.has(n)));
  if (skipped.length) $('range-help').textContent = `Ausgeblendet und nicht im Portal: ${skipped.join(', ')}`;
  updateSelection();
});

// ---------- present
function startPresenting(slides, startIdx = 0) {
  if (!state.doc || !slides.length) return;
  present({
    doc: state.doc,
    slides,
    start: startIdx,
    onClose: (s) => document.querySelector(`.card[data-no="${s.no}"] .card__open`)?.focus(),
  });
}
$('present-all').addEventListener('click', () => startPresenting(state.slides));
$('sel-present').addEventListener('click', () => startPresenting(state.slides.filter((s) => state.selected.has(s.no))));

// ---------- downloads
$('download-original').addEventListener('click', (e) => busy(e.currentTarget, async () => {
  try {
    const v = state.version;
    const buf = await getFile(v, 'pptx');
    saveBlob(`${safeName(deckTitle(v))}_v${v.version}.pptx`, new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }));
  } catch (err) { toast('Download fehlgeschlagen: ' + err.message, true); status(''); }
}));

$('sel-download').addEventListener('click', (e) => busy(e.currentTarget, async () => {
  try {
    const v = state.version;
    const buf = await getFile(v, 'pptx');
    status('Auswahl wird zusammengestellt …');
    const zip = await JSZip.loadAsync(buf);
    const { slides } = await readDeck(zip);
    const nos = [...state.selected].sort((a, b) => a - b);
    await keepSlides(zip, nos.map((n) => slides[n - 1].part));
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
    saveBlob(`${safeName(deckTitle(v))}_v${v.version}_Auswahl_${nos.length}-Folien.pptx`, blob);
    status('');
    toast(`${plural(nos.length, 'Folie', 'Folien')} als PowerPoint gespeichert (${fmtSize(blob.size)}).`);
  } catch (err) { console.error(err); toast('Zusammenstellen fehlgeschlagen: ' + err.message, true); status(''); }
}));

// ---------- admin: publish
function renderHistory() {
  const rows = [...state.manifest.versions].sort((a, b) => b.version - a.version);
  $('history').tBodies[0].innerHTML = rows.map((v) => `<tr>
      <td class="num">${v.version}</td><td>${fmtDateTime(v.publishedAt)}</td><td>${esc(v.publishedBy?.name || '')}</td>
      <td class="num">${v.slides.length}</td><td>${esc(v.note || '–')}</td></tr>`).join('')
    || '<tr><td colspan="5" class="hint">Noch keine Version veröffentlicht.</td></tr>';
}

function bindDrop(inputId, onFile) {
  const input = $(inputId);
  const drop = input.closest('.drop');
  input.addEventListener('change', () => input.files[0] && onFile(input.files[0]));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('is-over');
    if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
  });
}

bindDrop('file-pptx', async (file) => {
  const d = state.draft;
  d.pptx = null; d.slides = null;
  $('pptx-label').textContent = `${file.name} · ${fmtSize(file.size)}`;
  $('pptx-help').textContent = 'Wird geprüft …';
  $('pptx-help').classList.remove('is-error');
  try {
    if (!/\.pptx$/i.test(file.name)) throw new Error('Bitte eine .pptx-Datei wählen.');
    const zip = await JSZip.loadAsync(file);
    const { slides } = await readDeck(zip);
    if (!slides.length) throw new Error('Die Datei enthält keine Folien.');
    d.pptx = file;
    d.slides = slides;
    const hidden = slides.filter((s) => s.hidden).length;
    $('pptx-help').textContent = `${plural(slides.length, 'Folie', 'Folien')}${hidden ? `, davon ${hidden} ausgeblendet` : ''}.`;
    $('convert-pdf').hidden = isDemo || file.size > 2 * 1024 * 1024;
  } catch (e) {
    $('pptx-help').textContent = e.message;
    $('pptx-help').classList.add('is-error');
  }
  checkDraft();
});

async function takePdf(file, name) {
  const d = state.draft;
  d.pdf = null; d.pages = null;
  $('pdf-label').textContent = `${name || file.name} · ${fmtSize(file.size)}`;
  $('pdf-help').textContent = 'Wird geprüft …';
  $('pdf-help').classList.remove('is-error');
  try {
    if (file.type && file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name || '')) throw new Error('Bitte eine .pdf-Datei wählen.');
    const doc = await openPdf(await file.arrayBuffer());
    d.pdf = file;
    d.pages = doc.numPages;
    closePdf(d.pdfDoc);
    d.pdfDoc = doc;
    $('pdf-help').textContent = `${plural(doc.numPages, 'Seite', 'Seiten')}.`;
  } catch (e) {
    $('pdf-help').textContent = 'Das PDF ließ sich nicht öffnen: ' + e.message;
    $('pdf-help').classList.add('is-error');
  }
  checkDraft();
}
bindDrop('file-pdf', (f) => takePdf(f));

$('convert-pdf').addEventListener('click', (e) => busy(e.currentTarget, async () => {
  try {
    const pdf = await state.store.convertToPdf(state.draft.pptx);
    await takePdf(pdf, 'vom Server erzeugt');
  } catch (err) { toast('Umwandlung fehlgeschlagen: ' + err.message, true); }
}));

async function checkDraft() {
  const d = state.draft;
  const box = $('check');
  d.mapped = null;
  $('publish-btn').disabled = true;
  if (!d.slides || !d.pages) { box.hidden = true; return; }
  const m = mapPages(d.slides, d.pages);
  d.mapped = m;
  const firstVisible = m.slides.filter((s) => s.page).slice(0, 4);
  box.hidden = false;
  box.className = 'check' + (m.ok ? '' : ' is-error');
  box.innerHTML = `
    <h2>${m.ok ? 'Passt zusammen' : 'Passt nicht zusammen'}</h2>
    <p>${m.ok ? `${plural(m.slides.filter((s) => s.page).length, 'Folie', 'Folien')} erscheinen im Portal.` : ''} ${esc(m.warning || '')}</p>
    ${m.ok ? `<ol class="check__thumbs">${firstVisible.map((s) => `<li><span class="thumb" data-preview="${s.page}"></span><span class="num">${s.no}</span> ${esc(s.title || 'Ohne Titel')}</li>`).join('')}</ol>
    <p class="hint">Stimmen Bild und Titel überein? Dann ist das PDF die richtige Fassung.</p>` : ''}`;
  for (const el of box.querySelectorAll('[data-preview]')) {
    renderPage(d.pdfDoc, Number(el.dataset.preview), 200, 150).then((c) => el.replaceChildren(c)).catch(() => {});
  }
  $('publish-btn').disabled = !m.ok;
}

$('publish-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = state.draft;
  if (!d.mapped?.ok) return;
  busy($('publish-btn'), async () => {
    $('progress').hidden = false;
    $('publish-help').textContent = 'Wird hochgeladen …';
    $('publish-help').classList.remove('is-error');
    try {
      const entry = {
        note: $('note').value.trim(),
        fileName: d.pptx.name,
        pptxSize: d.pptx.size,
        pdfSize: d.pdf.size,
        slides: d.mapped.slides.map(({ no, title, hidden, page }) => ({ no, title, hidden, page })),
      };
      const v = await state.store.publish({ pptx: d.pptx, pdf: d.pdf, entry }, (p) => { $('progress-bar').style.width = Math.round(p * 100) + '%'; });
      state.published = v;
      $('publish-help').textContent = `Version ${v.version} ist veröffentlicht.`;
      toast(`Version ${v.version} ist veröffentlicht.`);
      await loadManifest();
      state.version = null; // reload slides view on next visit
      resetDraft();
      openNotify(v);
    } catch (err) {
      console.error(err);
      $('publish-help').textContent = 'Veröffentlichen fehlgeschlagen: ' + err.message;
      $('publish-help').classList.add('is-error');
    } finally {
      setTimeout(() => { $('progress').hidden = true; $('progress-bar').style.width = '0'; }, 800);
    }
  }).then(() => { $('publish-btn').disabled = !state.draft.mapped?.ok; });
});

function resetDraft() {
  closePdf(state.draft.pdfDoc);
  state.draft = { pptx: null, pdf: null, slides: null, pages: null, mapped: null };
  $('file-pptx').value = '';
  $('file-pdf').value = '';
  $('pptx-label').textContent = '.pptx auswählen oder hierher ziehen';
  $('pdf-label').textContent = '.pdf auswählen oder hierher ziehen';
  $('pptx-help').textContent = '';
  $('pdf-help').textContent = '';
  $('note').value = '';
  $('check').hidden = true;
  $('convert-pdf').hidden = true;
  $('publish-btn').disabled = true;
}

// ---------- admin: notify
async function openNotify(v) {
  $('notify-form').hidden = false;
  $('notify-log').innerHTML = '';
  const link = cfg.appUrl || '';
  let fileUrl = '';
  try { fileUrl = (await state.store.webUrl(v.version)) || ''; } catch { /* optional */ }
  $('notify-subject').value = `Neue Version ${v.version}: ${deckTitle(v)}`;
  $('notify-body').value = [
    'Hallo zusammen,',
    '',
    `die Präsentation „${deckTitle(v)}“ gibt es ab sofort in Version ${v.version} (${plural(v.slides.filter((s) => s.page).length, 'Folie', 'Folien')}).`,
    v.note ? `\nWas ist neu:\n${v.note}` : '',
    '',
    link ? `Im Folienportal ansehen, präsentieren und einzelne Folien herunterladen: ${link}` : 'Im Folienportal kannst du sie ansehen, präsentieren und einzelne Folien herunterladen.',
    fileUrl ? `Direkt in SharePoint (nur lesen): ${fileUrl}` : '',
    '',
    'Bitte ab jetzt nur noch diese Version verwenden.',
    '',
    `Viele Grüße\n${state.store.user.name}`,
  ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
  $('notify-teams').disabled = !isDemo && !(cfg.teamId && cfg.channelId);
  if ($('notify-teams').disabled) {
    $('notify-teams').checked = false;
    $('notify-teams').closest('label').title = 'Team- und Kanal-ID fehlen in config.js';
  }
  $('recipients-info').textContent = 'Empfänger werden geladen …';
  try {
    state.recipients = await state.store.recipients();
    const groups = state.recipients.filter((r) => r.group).length;
    $('recipients-info').textContent = `${plural(state.recipients.length, 'Empfänger', 'Empfänger')} aus der Gruppe „${cfg.userGroup || 'Folienportal Leser'}“${groups ? `, darunter ${groups} Verteiler` : ''}. Sie stehen in BCC und sehen einander nicht.`;
  } catch (e) {
    state.recipients = null;
    $('recipients-info').textContent = 'Empfänger konnten nicht geladen werden: ' + e.message;
    $('notify-mail').checked = false;
  }
  $('notify-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const toHtml = (text) => text.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')}</p>`).join('');

$('notify-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const mail = $('notify-mail').checked, teams = $('notify-teams').checked;
  if (!mail && !teams) { toast('Bitte E-Mail oder Teams auswählen.', true); return; }
  busy($('notify-btn'), async () => {
    const subject = $('notify-subject').value.trim();
    const html = toHtml($('notify-body').value);
    const log = (ok, text) => $('notify-log').insertAdjacentHTML('beforeend', `<li class="${ok ? 'is-ok' : 'is-error'}">${ok ? '✓' : '✕'} ${esc(text)}</li>`);
    if (mail) {
      try {
        if (!state.recipients?.length) throw new Error('keine Empfänger');
        log(true, await state.store.sendMail({ subject, html, recipients: state.recipients }));
      } catch (err) { log(false, 'E-Mail: ' + err.message); }
    }
    if (teams) {
      try { log(true, await state.store.postTeams({ subject, html })); } catch (err) { log(false, 'Teams: ' + err.message); }
    }
  });
});
$('notify-skip').addEventListener('click', () => { $('notify-form').hidden = true; });

start();

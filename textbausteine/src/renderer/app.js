/* global Splitter */
'use strict';

const $ = (sel, el = document) => el.querySelector(sel);
const COLORS = ['#2f6f8f', '#7a4fa3', '#b5562b', '#1d6b57', '#a23c5a', '#8a7a1f', '#4b5563', '#3f5fb5'];
const PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g;

const state = {
  data: { version: 1, categories: [], entries: [] },
  view: 'all', // 'all' | 'fav' | 'none' | Kategorie-ID
  query: '',
  sort: localStorage.getItem('sort') || 'uses',
  selectedId: null,
  visible: [],
};

const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const now = () => new Date().toISOString();
const norm = (s) => String(s || '').toLowerCase().normalize('NFC');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const catById = (id) => state.data.categories.find((c) => c.id === id) || null;
const entryById = (id) => state.data.entries.find((e) => e.id === id) || null;
const parseTags = (s) => [...new Set(String(s || '').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))];

/* ---------------- Speichern ---------------- */

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    window.api.save(state.data).catch((err) => toast(`Speichern fehlgeschlagen: ${err.message}`, { error: true }));
  }, 250);
}
window.addEventListener('beforeunload', () => { if (saveTimer) { clearTimeout(saveTimer); window.api.save(state.data); } });

/* ---------------- Meldungen ---------------- */

function toast(msg, { error = false, action = null, ms = 2600 } = {}) {
  const el = document.createElement('div');
  el.className = `toast${error ? ' error' : ''}`;
  el.append(document.createTextNode(msg));
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.onclick = () => { action.run(); el.remove(); };
    el.append(b);
  }
  $('#toasts').append(el);
  setTimeout(() => el.remove(), error ? 6000 : ms);
}

/* ---------------- Suche und Filter ---------------- */

function filtered() {
  const words = norm(state.query).split(/\s+/).filter(Boolean);
  let list = state.data.entries.filter((e) => {
    if (state.view === 'fav') return e.favorite;
    if (state.view === 'none') return !catById(e.categoryId);
    if (state.view !== 'all') return e.categoryId === state.view;
    return true;
  });
  if (words.length) {
    list = list
      .map((e) => {
        const title = norm(e.title);
        const hay = `${title}\n${norm(e.text)}\n${(e.tags || []).join(' ')}\n${norm(catById(e.categoryId)?.name)}`;
        if (!words.every((w) => hay.includes(w))) return null;
        const score = words.reduce((s, w) => s + (title.includes(w) ? 3 : 0) + ((e.tags || []).some((t) => t.startsWith(w)) ? 2 : 0), 0);
        return { e, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || sorter(a.e, b.e))
      .map((x) => x.e);
  } else {
    list.sort(sorter);
  }
  return list;
}

function sorter(a, b) {
  switch (state.sort) {
    case 'recent': return (b.lastUsed || '').localeCompare(a.lastUsed || '') || a.title.localeCompare(b.title, 'de');
    case 'new': return (b.created || '').localeCompare(a.created || '');
    case 'az': return a.title.localeCompare(b.title, 'de', { sensitivity: 'base' });
    default: return (b.favorite - a.favorite) || (b.uses || 0) - (a.uses || 0) || a.title.localeCompare(b.title, 'de');
  }
}

function highlight(text, words) {
  let html = esc(text);
  if (!words.length) return html;
  const re = new RegExp(`(${words.map((w) => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return html.replace(re, '<mark>$1</mark>');
}

/* ---------------- Darstellung ---------------- */

const ICONS = {
  star: '<svg viewBox="0 0 20 20"><path d="M10 2.8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z"/></svg>',
  edit: '<svg viewBox="0 0 20 20"><path d="M13.5 3.5l3 3L7 16H4v-3z"/></svg>',
  dup: '<svg viewBox="0 0 20 20"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2"/></svg>',
  trash: '<svg viewBox="0 0 20 20"><path d="M4 6h12M8 6V4h4v2M6 6l.8 10h6.4L14 6"/></svg>',
};

function counts() {
  const c = { all: state.data.entries.length, fav: 0, none: 0 };
  for (const e of state.data.entries) {
    if (e.favorite) c.fav++;
    if (!catById(e.categoryId)) c.none++;
    else c[e.categoryId] = (c[e.categoryId] || 0) + 1;
  }
  return c;
}

function renderNav() {
  const c = counts();
  const fixed = [
    { id: 'all', label: 'Alle', glyph: '≡' },
    { id: 'fav', label: 'Favoriten', glyph: '★' },
  ];
  if (c.none) fixed.push({ id: 'none', label: 'Ohne Kategorie', glyph: '○' });
  $('#nav-fixed').innerHTML = fixed.map((f) => `
    <button class="nav-item${state.view === f.id ? ' active' : ''}" data-view="${f.id}" ${f.id === 'none' ? 'data-drop-cat=""' : ''}>
      <span class="glyph">${f.glyph}</span><span class="label">${f.label}</span><span class="count">${c[f.id] || 0}</span>
    </button>`).join('');

  const cats = [...state.data.categories].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  $('#nav-cats').innerHTML = cats.map((cat) => `
    <button class="nav-item${state.view === cat.id ? ' active' : ''}" data-view="${cat.id}" data-drop-cat="${cat.id}">
      <span class="dot" style="background:${esc(cat.color)}"></span>
      <span class="label">${esc(cat.name)}</span>
      <span class="count">${c[cat.id] || 0}</span>
      <span class="more" data-cat-menu="${cat.id}" title="Kategorie bearbeiten" role="button" aria-label="Kategorie bearbeiten">⋯</span>
    </button>`).join('') || '<p class="muted" style="padding:4px 10px;margin:0;font-size:12.5px">Noch keine Kategorien</p>';
}

function viewTitle() {
  if (state.view === 'all') return 'Alle';
  if (state.view === 'fav') return 'Favoriten';
  if (state.view === 'none') return 'Ohne Kategorie';
  return catById(state.view)?.name || 'Alle';
}

function renderList() {
  const list = filtered();
  state.visible = list;
  if (!list.some((e) => e.id === state.selectedId)) state.selectedId = null;
  $('#view-title').textContent = state.query ? `Suche: „${state.query}“` : viewTitle();
  $('#view-count').textContent = `${list.length} ${list.length === 1 ? 'Baustein' : 'Bausteine'}`;

  const el = $('#list');
  if (!list.length) {
    el.innerHTML = state.query
      ? `<div class="empty"><h2>Nichts gefunden</h2><p>Kein Baustein enthält „${esc(state.query)}“${state.view !== 'all' ? ' in dieser Ansicht' : ''}.</p>
         ${state.view !== 'all' ? '<button class="btn" data-action="search-all">In allen suchen</button>' : ''}</div>`
      : `<div class="empty"><h2>Noch keine Bausteine hier</h2><p>Lege einen Baustein an oder lass Text aus einem Bild erkennen.<br>Bilder kannst du auch einfach ins Fenster ziehen oder mit Strg+V einfügen.</p>
         <button class="btn primary" data-action="new">Neuer Baustein</button> <button class="btn" data-action="image">Aus Bild erkennen</button></div>`;
    return;
  }
  const words = norm(state.query).split(/\s+/).filter(Boolean);
  el.innerHTML = list.map((e) => {
    const cat = catById(e.categoryId);
    const short = e.text.replace(/\n\s*\n+/g, '\n');
    const preview = highlight(short.length > 600 ? `${short.slice(0, 600)} …` : short, words)
      .replace(/\{\{(.+?)\}\}/g, '<span class="ph">{{$1}}</span>');
    const hasPh = PLACEHOLDER.test(e.text); PLACEHOLDER.lastIndex = 0;
    return `
    <article class="card${e.id === state.selectedId ? ' selected' : ''}" data-id="${e.id}" draggable="true" style="--cat:${cat ? esc(cat.color) : 'transparent'}" title="Klicken zum Kopieren">
      <div class="card-title">${e.favorite ? '<span class="fav-badge" aria-label="Favorit">★</span>' : ''}<span class="t">${highlight(e.title, words)}</span></div>
      <div class="card-side">
        <div class="card-tools">
          <button class="tool${e.favorite ? ' fav-on' : ''}" data-act="fav" title="${e.favorite ? 'Kein Favorit mehr' : 'Als Favorit markieren'}">${ICONS.star}</button>
          <button class="tool" data-act="edit" title="Bearbeiten (Strg+E)">${ICONS.edit}</button>
          <button class="tool" data-act="dup" title="Duplizieren">${ICONS.dup}</button>
          <button class="tool" data-act="del" title="Löschen (Entf)">${ICONS.trash}</button>
        </div>
        <span class="copy-hint">${hasPh ? 'Ausfüllen & kopieren' : 'Kopieren'}</span>
      </div>
      <div class="card-text">${preview}</div>
      <div class="card-meta">
        ${cat && state.view !== cat.id ? `<span class="chip"><span class="dot" style="background:${esc(cat.color)}"></span>${esc(cat.name)}</span>` : ''}
        ${(e.tags || []).map((t) => `<span class="tag">#${highlight(t, words)}</span>`).join('')}
        ${e.uses ? `<span>${e.uses}× kopiert</span>` : ''}
      </div>
    </article>`;
  }).join('');
}

function render() {
  renderNav();
  renderList();
}

/* ---------------- Kopieren ---------------- */

async function copyEntry(id) {
  const e = entryById(id);
  if (!e) return;
  const names = [...new Set([...e.text.matchAll(PLACEHOLDER)].map((m) => m[1]))];
  let text = e.text;
  if (names.length) {
    const filled = await fillPlaceholders(names);
    if (filled === null) return;
    if (filled !== 'raw') text = e.text.replace(PLACEHOLDER, (_m, n) => filled[n] ?? '');
  }
  await window.api.copy(text);
  e.uses = (e.uses || 0) + 1;
  e.lastUsed = now();
  save();
  state.selectedId = id;
  renderNav();
  renderList();
  const card = $(`.card[data-id="${CSS.escape(id)}"]`);
  if (card) { card.classList.add('copied'); card.scrollIntoView({ block: 'nearest' }); }
  toast(`„${e.title}“ kopiert`, { ms: 1800 });
}

function fillPlaceholders(names) {
  const dlg = $('#dlg-fill');
  const box = $('#fill-fields');
  const remembered = JSON.parse(localStorage.getItem('placeholders') || '{}');
  box.innerHTML = names.map((n, i) => `
    <label class="field" style="margin-bottom:10px"><span>${esc(n)}</span>
      <input data-name="${esc(n)}" value="${esc(remembered[n] || '')}" ${i === 0 ? 'autofocus' : ''}></label>`).join('');
  return new Promise((resolve) => {
    let result = null;
    $('#fill-raw').onclick = () => { result = 'raw'; dlg.close(); };
    $('#form-fill').onsubmit = () => {
      result = {};
      for (const inp of box.querySelectorAll('input')) result[inp.dataset.name] = inp.value;
      localStorage.setItem('placeholders', JSON.stringify({ ...remembered, ...result }));
    };
    dlg.onclose = () => resolve(result);
    dlg.showModal();
    const first = box.querySelector('input');
    if (first) { first.focus(); first.select(); }
  });
}

/* ---------------- Bearbeiten ---------------- */

function categoryOptions(selected, { withNew = false, withNone = true } = {}) {
  const cats = [...state.data.categories].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  return (withNone ? `<option value="">Ohne Kategorie</option>` : '')
    + cats.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('')
    + (withNew ? '<option value="__new">+ Neue Kategorie …</option>' : '');
}

// Wählt jemand „Neue Kategorie …“ in einer Auswahlliste, wird sie angelegt und ausgewählt.
async function handleNewCategorySelect(select, fallback) {
  if (select.value !== '__new') return false;
  const cat = await editCategory(null);
  if (cat) {
    for (const s of document.querySelectorAll('select[data-cat-select]')) {
      const v = s === select ? cat.id : s.value;
      s.innerHTML = categoryOptions(v, { withNew: true });
      s.value = v;
    }
  } else {
    select.value = fallback || '';
  }
  return true;
}

function editEntry(id, preset = {}) {
  const e = id ? entryById(id) : null;
  const dlg = $('#dlg-edit');
  const f = $('#form-edit');
  $('#edit-heading').textContent = e ? 'Baustein bearbeiten' : 'Neuer Baustein';
  const defCat = e ? e.categoryId : (preset.categoryId ?? (catById(state.view) ? state.view : ''));
  f.categoryId.innerHTML = categoryOptions(defCat, { withNew: true });
  f.categoryId.dataset.catSelect = '';
  f.categoryId.value = defCat || '';
  let lastCat = f.categoryId.value;
  f.categoryId.onchange = async () => {
    if (!(await handleNewCategorySelect(f.categoryId, lastCat))) lastCat = f.categoryId.value;
    else lastCat = f.categoryId.value;
  };
  f.title.value = e ? e.title : (preset.title || '');
  f.tags.value = e ? (e.tags || []).join(', ') : '';
  f.text.value = e ? e.text : (preset.text || '');
  f.onsubmit = (ev) => {
    if (ev.submitter?.value !== 'save') return;
    const values = {
      title: f.title.value.trim() || Splitter.shortTitle(f.text.value),
      text: f.text.value.replace(/\s+$/, ''),
      categoryId: f.categoryId.value && f.categoryId.value !== '__new' ? f.categoryId.value : null,
      tags: parseTags(f.tags.value),
      updated: now(),
    };
    if (e) Object.assign(e, values);
    else {
      const ne = { id: uid('e'), favorite: false, uses: 0, lastUsed: null, created: now(), source: 'manuell', ...values };
      state.data.entries.push(ne);
      state.selectedId = ne.id;
    }
    save();
    render();
    toast(e ? 'Gespeichert' : 'Baustein angelegt');
  };
  dlg.showModal();
  (e ? f.text : f.title).focus();
}

function deleteEntry(id) {
  const idx = state.data.entries.findIndex((x) => x.id === id);
  if (idx < 0) return;
  const [removed] = state.data.entries.splice(idx, 1);
  save();
  render();
  toast(`„${removed.title}“ gelöscht`, {
    ms: 6000,
    action: { label: 'Rückgängig', run: () => { state.data.entries.splice(idx, 0, removed); save(); render(); } },
  });
}

function duplicateEntry(id) {
  const e = entryById(id);
  if (!e) return;
  const copy = { ...e, id: uid('e'), title: `${e.title} (Kopie)`, uses: 0, lastUsed: null, created: now(), updated: now(), tags: [...(e.tags || [])] };
  state.data.entries.push(copy);
  save();
  state.selectedId = copy.id;
  render();
  editEntry(copy.id);
}

/* ---------------- Kategorien ---------------- */

function promptDialog({ title, text = '', value = '', ok = 'OK', input = true, color = null, danger = false }) {
  const dlg = $('#dlg-prompt');
  $('#prompt-title').textContent = title;
  $('#prompt-text').textContent = text;
  $('#prompt-text').hidden = !text;
  $('#prompt-field').hidden = !input;
  const inp = $('#prompt-input');
  inp.value = value;
  inp.required = input;
  const okBtn = $('#prompt-ok');
  okBtn.textContent = ok;
  okBtn.className = `btn ${danger ? 'danger' : 'primary'}`;
  let chosen = color;
  const colors = $('#prompt-colors');
  colors.innerHTML = color ? COLORS.map((c) => `<button type="button" class="swatch${c === color ? ' on' : ''}" data-color="${c}" style="background:${c}" aria-label="Farbe ${c}"></button>`).join('') : '';
  colors.onclick = (ev) => {
    const b = ev.target.closest('[data-color]');
    if (!b) return;
    chosen = b.dataset.color;
    colors.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('on', s === b));
  };
  return new Promise((resolve) => {
    let result = null;
    $('#form-prompt').onsubmit = (ev) => {
      if (ev.submitter && ev.submitter.value !== 'ok') return;
      result = input ? { value: inp.value.trim(), color: chosen } : true;
    };
    dlg.onclose = () => resolve(result);
    dlg.showModal();
    if (input) { inp.focus(); inp.select(); } else okBtn.focus();
  });
}

async function editCategory(id) {
  const cat = id ? catById(id) : null;
  const used = new Set(state.data.categories.map((c) => c.color));
  const color = cat ? cat.color : (COLORS.find((c) => !used.has(c)) || COLORS[state.data.categories.length % COLORS.length]);
  const res = await promptDialog({ title: cat ? 'Kategorie bearbeiten' : 'Neue Kategorie', value: cat ? cat.name : '', ok: cat ? 'Speichern' : 'Anlegen', color });
  if (!res || !res.value) return null;
  const clash = state.data.categories.find((c) => c.id !== id && norm(c.name) === norm(res.value));
  if (clash) { toast(`Die Kategorie „${clash.name}“ gibt es schon`, { error: true }); return clash; }
  if (cat) { cat.name = res.value; cat.color = res.color; save(); render(); return cat; }
  const nc = { id: uid('c'), name: res.value, color: res.color };
  state.data.categories.push(nc);
  save();
  render();
  return nc;
}

async function categoryMenu(id) {
  const cat = catById(id);
  if (!cat) return;
  const dlg = $('#dlg-prompt');
  // Kleines Auswahlmenü über den Bestätigungsdialog: Bearbeiten oder Löschen.
  const choice = await new Promise((resolve) => {
    $('#prompt-title').textContent = cat.name;
    $('#prompt-text').hidden = true;
    $('#prompt-field').hidden = true;
    $('#prompt-colors').innerHTML = `
      <button type="button" class="btn" data-choice="edit">Umbenennen / Farbe</button>
      <button type="button" class="btn danger" data-choice="delete">Löschen …</button>`;
    let result = null;
    $('#prompt-colors').onclick = (ev) => {
      const b = ev.target.closest('[data-choice]');
      if (b) { result = b.dataset.choice; dlg.close(); }
    };
    const okBtn = $('#prompt-ok');
    okBtn.hidden = true;
    $('#form-prompt').onsubmit = () => {};
    dlg.onclose = () => { okBtn.hidden = false; resolve(result); };
    dlg.showModal();
  });
  if (choice === 'edit') editCategory(id);
  if (choice === 'delete') {
    const n = state.data.entries.filter((e) => e.categoryId === id).length;
    const ok = await promptDialog({
      title: `„${cat.name}“ löschen?`,
      text: n ? `${n} ${n === 1 ? 'Baustein bleibt' : 'Bausteine bleiben'} erhalten und ${n === 1 ? 'steht' : 'stehen'} danach unter „Ohne Kategorie“.` : 'Die Kategorie ist leer.',
      input: false, ok: 'Löschen', danger: true,
    });
    if (!ok) return;
    state.data.categories = state.data.categories.filter((c) => c.id !== id);
    for (const e of state.data.entries) if (e.categoryId === id) e.categoryId = null;
    if (state.view === id) state.view = 'all';
    save();
    render();
  }
}

/* ---------------- Bilder: Vorbereitung und Erkennung ---------------- */

/** Vergrößert kleine Bilder, wandelt in Graustufen und dreht dunkle Bilder (Dark Mode) um. */
function prepareImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(3, Math.max(1, 1800 / img.naturalWidth));
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      const px = ctx.getImageData(0, 0, w, h);
      const d = px.data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) {
        const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        d[i] = d[i + 1] = d[i + 2] = g;
        sum += g;
      }
      const invert = sum / (d.length / 4) < 115;
      if (invert) for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = 255 - d[i];
      ctx.putImageData(px, 0, 0);
      resolve(cv.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Das Bild konnte nicht geladen werden.'));
    img.src = dataUrl;
  });
}

const review = { chunks: [], images: [], busy: 0 };

function openReview() {
  const dlg = $('#dlg-review');
  if (!dlg.open) {
    review.chunks = [];
    review.images = [];
    $('#review-cat-all').innerHTML = `<option value="">– nicht ändern –</option>${categoryOptions('', { withNew: true })}`;
    $('#review-cat-all').dataset.catSelect = '';
    dlg.showModal();
  }
  renderReview();
}

async function recognizeImages(images) {
  if (!images.length) return;
  openReview();
  for (const img of images) {
    const item = { id: uid('i'), name: img.name || 'Bild aus Zwischenablage', src: img.dataUrl, progress: 0, status: 'Wartet …' };
    review.images.push(item);
  }
  renderReview();
  for (const item of review.images.filter((i) => i.status === 'Wartet …')) {
    review.busy++;
    item.status = 'Bild wird vorbereitet …';
    renderReviewImages();
    try {
      const prepared = await prepareImage(item.src);
      item.status = 'Text wird erkannt …';
      renderReviewImages();
      const off = window.api.onOcrProgress((m) => {
        if (m.status === 'recognizing text') { item.progress = m.progress; item.status = `Text wird erkannt … ${Math.round(m.progress * 100)} %`; }
        else if (/load|initializ/.test(m.status)) item.status = 'Texterkennung startet …';
        updateImageProgress(item);
      });
      let page;
      try { page = await window.api.ocr(prepared); } finally { off(); }
      const chunks = Splitter.splitOcr(page);
      item.progress = 1;
      item.status = chunks.length
        ? `${chunks.length} ${chunks.length === 1 ? 'Abschnitt' : 'Abschnitte'} erkannt · Qualität ${Math.round(page.confidence)} %`
        : 'Kein Text gefunden';
      addReviewChunks(chunks, item.name);
    } catch (err) {
      item.status = `Fehler: ${err.message || err}`;
      toast(`Texterkennung fehlgeschlagen: ${err.message || err}`, { error: true });
    } finally {
      review.busy--;
      renderReview();
    }
  }
}

function addReviewChunks(chunks, source) {
  const existing = new Set(state.data.entries.map((e) => norm(e.text).replace(/\s+/g, ' ')));
  const allCat = $('#review-cat-all').value;
  for (const c of chunks) {
    const dup = existing.has(norm(c.text).replace(/\s+/g, ' '));
    const suggested = Splitter.suggestCategory(`${c.title} ${c.text}`, state.data.entries, state.data.categories);
    review.chunks.push({
      id: uid('k'), title: c.title, text: c.text, tags: '', source, dup,
      selected: c.selected && !dup,
      categoryId: allCat && allCat !== '__new' ? allCat : (suggested || (catById(state.view) ? state.view : '')),
      suggested: !allCat && !!suggested,
    });
  }
}

function updateImageProgress(item) {
  const el = $(`.review-image[data-id="${item.id}"]`);
  if (!el) return;
  el.querySelector('.progress > i').style.width = `${Math.round(item.progress * 100)}%`;
  el.querySelector('.st').textContent = item.status;
}

function renderReviewImages() {
  $('#review-images').innerHTML = review.images.map((i) => `
    <figure class="review-image" data-id="${i.id}" style="margin:0">
      <img src="${i.src}" alt="">
      <div class="progress"><i style="width:${Math.round(i.progress * 100)}%"></i></div>
      <figcaption class="cap"><span>${esc(i.name)}</span><span class="st">${esc(i.status)}</span></figcaption>
    </figure>`).join('') || '<p class="review-empty">Kein Bild</p>';
}

function renderReview() {
  renderReviewImages();
  const n = review.chunks.filter((c) => c.selected).length;
  $('#review-status').textContent = review.busy
    ? 'Texterkennung läuft – du kannst schon prüfen und korrigieren.'
    : review.chunks.length
      ? `${review.chunks.length} Abschnitte gefunden, ${n} ausgewählt. Titel, Kategorie und Text kannst du hier noch ändern.`
      : 'Noch nichts gefunden.';
  const save = $('#review-save');
  save.textContent = n === 1 ? '1 Baustein übernehmen' : `${n} Bausteine übernehmen`;
  save.disabled = !n;

  const box = $('#review-chunks');
  if (!review.chunks.length) {
    box.innerHTML = `<p class="review-empty">${review.busy ? 'Erkennung läuft …' : 'Hier erscheinen die erkannten Abschnitte.'}</p>`;
    return;
  }
  box.innerHTML = review.chunks.map((c, i) => `
    <div class="chunk${c.selected ? '' : ' off'}" data-k="${c.id}">
      <input type="checkbox" data-f="selected" ${c.selected ? 'checked' : ''} aria-label="Übernehmen">
      <div class="chunk-main">
        <div class="chunk-row">
          <input type="text" class="c-title" data-f="title" value="${esc(c.title)}" placeholder="Titel">
          <select class="c-cat" data-f="categoryId" data-cat-select title="${c.suggested ? 'Vorschlag anhand ähnlicher Bausteine' : ''}">${categoryOptions(c.categoryId, { withNew: true })}</select>
          <input type="text" class="c-tags" data-f="tags" value="${esc(c.tags)}" placeholder="Schlagwörter">
        </div>
        <textarea data-f="text" rows="${Math.min(10, Math.max(2, Math.ceil(c.text.length / 95) + (c.text.match(/\n/g) || []).length))}">${esc(c.text)}</textarea>
        <div class="chunk-tools">
          ${i > 0 ? '<button type="button" class="btn ghost small" data-k-act="merge" title="Mit dem Abschnitt darüber zusammenführen">↑ Mit oberem verbinden</button>' : ''}
          <button type="button" class="btn ghost small" data-k-act="split" title="Text an der Cursorposition in zwei Bausteine teilen">An Cursor teilen</button>
          <button type="button" class="btn ghost small" data-k-act="remove">Entfernen</button>
          ${c.dup ? '<span class="dup">Schon vorhanden</span>' : ''}
          <span class="src">${esc(c.source || '')}</span>
        </div>
      </div>
    </div>`).join('');
}

function reviewChunk(el) {
  const k = el.closest('[data-k]');
  return k ? review.chunks.find((c) => c.id === k.dataset.k) : null;
}

function bindReview() {
  const box = $('#review-chunks');
  box.addEventListener('input', (ev) => {
    const c = reviewChunk(ev.target);
    const f = ev.target.dataset.f;
    if (!c || !f || f === 'selected' || f === 'categoryId') return;
    c[f] = ev.target.value;
  });
  box.addEventListener('change', async (ev) => {
    const c = reviewChunk(ev.target);
    const f = ev.target.dataset.f;
    if (!c) return;
    if (f === 'selected') { c.selected = ev.target.checked; renderReview(); }
    if (f === 'categoryId') {
      if (await handleNewCategorySelect(ev.target, c.categoryId)) { /* Auswahl bereits gesetzt */ }
      c.categoryId = ev.target.value === '__new' ? c.categoryId : ev.target.value;
      c.suggested = false;
    }
  });
  box.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-k-act]');
    if (!b) return;
    const c = reviewChunk(b);
    const i = review.chunks.indexOf(c);
    if (b.dataset.kAct === 'remove') review.chunks.splice(i, 1);
    if (b.dataset.kAct === 'merge' && i > 0) {
      const prev = review.chunks[i - 1];
      const head = c.title && !c.text.startsWith(c.title) && c.title !== Splitter.shortTitle(c.text) ? `${c.title}\n` : '';
      prev.text = `${prev.text}\n\n${head}${c.text}`.trim();
      prev.selected = true;
      review.chunks.splice(i, 1);
    }
    if (b.dataset.kAct === 'split') {
      const ta = b.closest('.chunk').querySelector('textarea');
      const pos = ta.selectionStart;
      const a = ta.value.slice(0, pos).trim();
      const rest = ta.value.slice(pos).trim();
      if (!a || !rest) { toast('Setze den Cursor in den Text an die Stelle, an der geteilt werden soll.'); return; }
      c.text = a;
      const [second] = Splitter.splitText(rest).length === 1 ? Splitter.splitText(rest) : [{ title: Splitter.shortTitle(rest), text: rest }];
      review.chunks.splice(i + 1, 0, { ...c, id: uid('k'), title: second.title, text: second.text, selected: true, dup: false });
    }
    renderReview();
  });
  $('#review-cat-all').addEventListener('change', async (ev) => {
    const sel = ev.target;
    if (sel.value === '__new') {
      const cat = await editCategory(null);
      sel.innerHTML = `<option value="">– nicht ändern –</option>${categoryOptions(cat ? cat.id : '', { withNew: true })}`;
      sel.value = cat ? cat.id : '';
    }
    if (!sel.value) return;
    for (const c of review.chunks) { c.categoryId = sel.value; c.suggested = false; }
    renderReview();
  });
  $('#review-suggest').addEventListener('click', () => {
    let n = 0;
    for (const c of review.chunks) {
      const s = Splitter.suggestCategory(`${c.title} ${c.text}`, state.data.entries, state.data.categories);
      if (s) { c.categoryId = s; c.suggested = true; n++; }
    }
    renderReview();
    toast(n ? `Für ${n} ${n === 1 ? 'Abschnitt' : 'Abschnitte'} eine Kategorie vorgeschlagen` : 'Keine passende Kategorie gefunden – es gibt noch zu wenig ähnliche Bausteine.');
  });
  $('#review-more').addEventListener('click', async () => recognizeImages(await window.api.pickImages()));
  $('#review-cancel').addEventListener('click', () => closeReview());
  $('#dlg-review').addEventListener('cancel', (ev) => { ev.preventDefault(); closeReview(); });
  $('#review-save').addEventListener('click', () => {
    const chosen = review.chunks.filter((c) => c.selected && c.text.trim());
    const t = now();
    for (const c of chosen) {
      state.data.entries.push({
        id: uid('e'), title: c.title.trim() || Splitter.shortTitle(c.text), text: c.text.trim(),
        categoryId: catById(c.categoryId) ? c.categoryId : null, tags: parseTags(c.tags),
        favorite: false, uses: 0, lastUsed: null, created: t, updated: t, source: 'bild',
      });
    }
    save();
    review.chunks = [];
    $('#dlg-review').close();
    state.query = '';
    $('#search').value = '';
    render();
    toast(`${chosen.length} ${chosen.length === 1 ? 'Baustein' : 'Bausteine'} übernommen`);
  });
}

async function closeReview() {
  const n = review.chunks.filter((c) => c.selected).length;
  if (n) {
    const ok = await promptDialog({ title: 'Erkennung verwerfen?', text: `${n} ausgewählte Abschnitte werden nicht übernommen.`, input: false, ok: 'Verwerfen', danger: true });
    if (!ok) return;
  }
  review.chunks = [];
  $('#dlg-review').close();
}

/* ---------------- Text einfügen und aufteilen ---------------- */

function openSplit(text = '') {
  const dlg = $('#dlg-split');
  $('#split-input').value = text;
  $('#form-split').onsubmit = (ev) => {
    if (ev.submitter?.value !== 'ok') return;
    const chunks = Splitter.splitText($('#split-input').value);
    if (!chunks.length) { toast('Kein Text zum Aufteilen'); return; }
    openReview();
    addReviewChunks(chunks, 'Eingefügter Text');
    renderReview();
  };
  dlg.showModal();
  $('#split-input').focus();
}

/* ---------------- Ereignisse ---------------- */

function selectRelative(delta) {
  const list = state.visible;
  if (!list.length) return;
  let i = list.findIndex((e) => e.id === state.selectedId);
  i = i < 0 ? (delta > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, i + delta));
  state.selectedId = list[i].id;
  document.querySelectorAll('.card').forEach((c) => c.classList.toggle('selected', c.dataset.id === state.selectedId));
  $(`.card[data-id="${CSS.escape(state.selectedId)}"]`)?.scrollIntoView({ block: 'nearest' });
}

function anyDialogOpen() {
  return !!document.querySelector('dialog[open]');
}

function bind() {
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

  $('#btn-new').onclick = () => editEntry(null);
  $('#btn-image').onclick = async () => recognizeImages(await window.api.pickImages());
  $('#btn-paste-split').onclick = () => openSplit();
  $('#btn-add-cat').onclick = () => editCategory(null);
  $('#btn-export').onclick = async () => {
    const p = await window.api.exportData(state.data);
    if (p) toast('Exportiert');
  };
  $('#btn-import').onclick = importData;

  const search = $('#search');
  search.addEventListener('input', () => { state.query = search.value.trim(); renderList(); });
  search.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); selectRelative(1); }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); selectRelative(-1); }
    if (ev.key === 'Enter') {
      ev.preventDefault();
      if (!state.selectedId && state.visible.length) state.selectedId = state.visible[0].id;
      if (state.selectedId) copyEntry(state.selectedId);
    }
    if (ev.key === 'Escape' && search.value) { ev.stopPropagation(); search.value = ''; state.query = ''; renderList(); }
  });

  const theme = $('#theme');
  theme.value = document.documentElement.dataset.theme || '';
  theme.onchange = () => {
    document.documentElement.dataset.theme = theme.value;
    localStorage.setItem('theme', theme.value);
  };

  const sort = $('#sort');
  sort.value = state.sort;
  sort.onchange = () => { state.sort = sort.value; localStorage.setItem('sort', state.sort); renderList(); };

  for (const navId of ['#nav-fixed', '#nav-cats']) {
    const nav = $(navId);
    nav.addEventListener('click', (ev) => {
      const more = ev.target.closest('[data-cat-menu]');
      if (more) { ev.stopPropagation(); categoryMenu(more.dataset.catMenu); return; }
      const item = ev.target.closest('[data-view]');
      if (!item) return;
      state.view = item.dataset.view;
      state.selectedId = null;
      render();
    });
    nav.addEventListener('dblclick', (ev) => {
      const item = ev.target.closest('[data-drop-cat]');
      if (item && item.dataset.dropCat) editCategory(item.dataset.dropCat);
    });
    // Karten auf eine Kategorie ziehen, um sie zu verschieben.
    nav.addEventListener('dragover', (ev) => {
      const item = ev.target.closest('[data-drop-cat]');
      if (!item || !ev.dataTransfer.types.includes('application/x-baustein')) return;
      ev.preventDefault();
      nav.querySelectorAll('.drop-target').forEach((n) => n.classList.remove('drop-target'));
      item.classList.add('drop-target');
    });
    nav.addEventListener('dragleave', (ev) => ev.target.closest?.('[data-drop-cat]')?.classList.remove('drop-target'));
    nav.addEventListener('drop', (ev) => {
      const item = ev.target.closest('[data-drop-cat]');
      const id = ev.dataTransfer.getData('application/x-baustein');
      if (!item || !id) return;
      ev.preventDefault();
      const e = entryById(id);
      if (!e) return;
      e.categoryId = item.dataset.dropCat || null;
      e.updated = now();
      save();
      render();
      toast(`Verschoben nach „${catById(e.categoryId)?.name || 'Ohne Kategorie'}“`);
    });
  }

  const list = $('#list');
  list.addEventListener('click', (ev) => {
    const action = ev.target.closest('[data-action]');
    if (action) {
      if (action.dataset.action === 'new') editEntry(null);
      if (action.dataset.action === 'image') $('#btn-image').click();
      if (action.dataset.action === 'search-all') { state.view = 'all'; render(); }
      return;
    }
    const card = ev.target.closest('.card');
    if (!card) return;
    const id = card.dataset.id;
    const tool = ev.target.closest('[data-act]');
    if (tool) {
      ev.stopPropagation();
      state.selectedId = id;
      const e = entryById(id);
      if (tool.dataset.act === 'fav') { e.favorite = !e.favorite; save(); render(); }
      if (tool.dataset.act === 'edit') editEntry(id);
      if (tool.dataset.act === 'dup') duplicateEntry(id);
      if (tool.dataset.act === 'del') deleteEntry(id);
      return;
    }
    if (window.getSelection().toString()) return; // Text markiert statt kopieren
    copyEntry(id);
  });
  list.addEventListener('dblclick', (ev) => {
    const card = ev.target.closest('.card');
    if (card && !ev.target.closest('[data-act]')) editEntry(card.dataset.id);
  });
  list.addEventListener('dragstart', (ev) => {
    const card = ev.target.closest('.card');
    if (!card) return;
    const e = entryById(card.dataset.id);
    ev.dataTransfer.setData('application/x-baustein', card.dataset.id);
    ev.dataTransfer.setData('text/plain', e ? e.text : '');
    ev.dataTransfer.effectAllowed = 'copyMove';
  });
  list.addEventListener('dragend', () => document.querySelectorAll('.drop-target').forEach((n) => n.classList.remove('drop-target')));

  document.addEventListener('keydown', (ev) => {
    const ctrl = ev.ctrlKey || ev.metaKey;
    const inField = ev.target.matches('input, textarea, select');
    if (anyDialogOpen()) return;
    if (ctrl && ev.key.toLowerCase() === 'f') { ev.preventDefault(); search.focus(); search.select(); return; }
    if (ctrl && ev.key.toLowerCase() === 'n') { ev.preventDefault(); editEntry(null); return; }
    if (ctrl && ev.key.toLowerCase() === 'i') { ev.preventDefault(); $('#btn-image').click(); return; }
    if (ctrl && ev.key.toLowerCase() === 'e' && state.selectedId) { ev.preventDefault(); editEntry(state.selectedId); return; }
    if (inField) return;
    if (ev.key === 'ArrowDown') { ev.preventDefault(); selectRelative(1); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); selectRelative(-1); }
    else if (ev.key === 'Enter' && state.selectedId) { ev.preventDefault(); copyEntry(state.selectedId); }
    else if (ev.key === 'Delete' && state.selectedId) { ev.preventDefault(); deleteEntry(state.selectedId); }
    else if (ev.key === '/' || (ev.key.length === 1 && !ctrl && !ev.altKey && /\S/.test(ev.key))) {
      // Einfach lostippen: springt in die Suche.
      search.focus();
      if (ev.key === '/') ev.preventDefault();
    }
  });

  // Strg+V außerhalb von Eingabefeldern: Bild → Erkennung, Text → Aufteilen.
  document.addEventListener('paste', async (ev) => {
    if (ev.target.matches('input, textarea')) return;
    const reviewOpen = $('#dlg-review').open;
    if (anyDialogOpen() && !reviewOpen) return;
    const files = [...(ev.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
    if (files.length) {
      ev.preventDefault();
      recognizeImages(await Promise.all(files.map(fileToImage)));
      return;
    }
    const img = await window.api.readClipboardImage();
    if (img) { ev.preventDefault(); recognizeImages([{ name: 'Bild aus Zwischenablage', dataUrl: img }]); return; }
    const text = ev.clipboardData?.getData('text/plain');
    if (text && text.trim() && !reviewOpen) { ev.preventDefault(); openSplit(text); }
  });

  // Bilder ins Fenster ziehen.
  let dragDepth = 0;
  const overlay = $('#drop-overlay');
  const hasFiles = (ev) => ev.dataTransfer && [...ev.dataTransfer.types].includes('Files');
  window.addEventListener('dragenter', (ev) => { if (hasFiles(ev)) { dragDepth++; overlay.classList.add('on'); } });
  window.addEventListener('dragleave', (ev) => { if (hasFiles(ev) && --dragDepth <= 0) { dragDepth = 0; overlay.classList.remove('on'); } });
  window.addEventListener('dragover', (ev) => { if (hasFiles(ev)) ev.preventDefault(); });
  window.addEventListener('drop', async (ev) => {
    if (!hasFiles(ev)) return;
    ev.preventDefault();
    dragDepth = 0;
    overlay.classList.remove('on');
    const files = [...ev.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (!files.length) { toast('Bitte Bilddateien ablegen (PNG, JPG, WebP …)', { error: true }); return; }
    recognizeImages(await Promise.all(files.map(fileToImage)));
  });

  window.api.onShown(() => {
    if (anyDialogOpen()) return;
    search.focus();
    search.select();
  });

  bindReview();
}

function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve({ name: file.name || 'Bild', dataUrl: r.result });
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

async function importData() {
  let data;
  try { data = await window.api.importData(); } catch (err) { toast(`Import fehlgeschlagen: ${err.message}`, { error: true }); return; }
  if (!data) return;
  const catMap = new Map();
  let newCats = 0;
  for (const c of data.categories || []) {
    const same = state.data.categories.find((x) => x.id === c.id || norm(x.name) === norm(c.name));
    if (same) catMap.set(c.id, same.id);
    else { const nc = { id: uid('c'), name: c.name, color: c.color || COLORS[0] }; state.data.categories.push(nc); catMap.set(c.id, nc.id); newCats++; }
  }
  const known = new Set(state.data.entries.map((e) => `${norm(e.title)}\n${norm(e.text)}`));
  let added = 0;
  for (const e of data.entries) {
    if (!e || !e.text) continue;
    const key = `${norm(e.title)}\n${norm(e.text)}`;
    if (known.has(key)) continue;
    known.add(key);
    state.data.entries.push({
      favorite: false, uses: 0, lastUsed: null, created: now(), updated: now(), tags: [], ...e,
      id: uid('e'), title: e.title || Splitter.shortTitle(e.text), categoryId: catMap.get(e.categoryId) || null,
    });
    added++;
  }
  save();
  render();
  toast(`${added} Bausteine importiert${newCats ? `, ${newCats} neue Kategorien` : ''}${added < data.entries.length ? ` · ${data.entries.length - added} schon vorhanden` : ''}`);
}

async function init() {
  state.data = await window.api.load();
  bind();
  render();
  const hk = await window.api.hotkey();
  $('#hotkey-hint').textContent = hk
    ? `${hk.replace('CommandOrControl', navigator.platform.startsWith('Mac') ? '⌘' : 'Strg').replace('Shift', 'Umschalt').replace('Space', 'Leertaste').replace(/\+/g, ' + ')} holt das Fenster von überall nach vorn.`
    : '';
  $('#search').focus();
}

init().catch((err) => toast(`Start fehlgeschlagen: ${err.message}`, { error: true }));

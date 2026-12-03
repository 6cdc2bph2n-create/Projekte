(() => {
  'use strict';

  /* ---------- Helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const has = (v) => v !== null && v !== undefined && String(v).trim() !== '';
  const fmtInt = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
  const fmtEur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const fmtEurShort = (n) => {
    if (!Number.isFinite(n)) return '';
    if (Math.abs(n) >= 1e6) return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(n / 1e6) + ' Mio. €';
    return fmtEur.format(n);
  };
  const fmtTime = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });
  const fmtDate = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const fmtMonth = new Intl.DateTimeFormat('de-DE', { month: 'long' });
  const fmtMonthYear = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' });
  const fmtMonthShort = new Intl.DateTimeFormat('de-DE', { month: 'short' });
  const parseDay = (s) => (s ? new Date(s + 'T00:00:00') : null);
  const fmtSize = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  const ext = (name) => { const m = /\.([a-z0-9]{1,5})$/i.exec(name || ''); return m ? m[1].toUpperCase() : 'Datei'; };
  const isImage = (f) => /^image\/(png|jpe?g|gif|webp|svg\+xml)$/.test(f.type || '');
  const MAX_FILE = 15 * 1024 * 1024;
  const ARTEN = ['Telefonisch', 'Persönlicher Termin', 'Videoberatung', 'E-Mail', 'Brief oder Mailing', 'Online-Kampagne', 'Veranstaltung'];

  function parseNumber(raw) {
    let s = String(raw ?? '').trim().toLowerCase();
    if (!s) return { ok: true, value: null };
    let mult = 1;
    if (/(mio|million)/.test(s)) mult = 1e6;
    else if (/(tsd|tausend|k\b)/.test(s)) mult = 1e3;
    s = s.replace(/€|eur|mio\.?|millionen|million|tsd\.?|tausend|\bk\b|\s/g, '');
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(s)) return { ok: false, value: null };
    return { ok: true, value: Math.round(parseFloat(s) * mult * 100) / 100 };
  }

  function zeitraumText(r, long) {
    const a = parseDay(r.von), b = parseDay(r.bis);
    if (!a && !b) return '';
    if (long) return [a ? fmtDate.format(a) : 'offen', b ? fmtDate.format(b) : 'offen'].join(' bis ');
    if (a && b) {
      if (a.getFullYear() === b.getFullYear()) {
        return a.getMonth() === b.getMonth() ? fmtMonthYear.format(a) : fmtMonth.format(a) + ' bis ' + fmtMonthYear.format(b);
      }
      return fmtMonthYear.format(a) + ' bis ' + fmtMonthYear.format(b);
    }
    return a ? 'ab ' + fmtMonthYear.format(a) : 'bis ' + fmtMonthYear.format(b);
  }

  function blank() {
    const now = new Date().toISOString();
    return { id: uid(), titel: '', ziel: '', zielgruppe: '', selektion: '', kunden: null, ertrag: null, vziel: '', ansprache: '', arten: [], verantwortlich: '', von: '', bis: '', erfolg: '', files: [], links: [], notiz: '', created: now, updated: now };
  }

  function progress(r) {
    const ziel = [r.ziel, r.zielgruppe, r.selektion, r.kunden, r.ertrag].filter(has).length;
    const auftrag = [r.vziel, has(r.ansprache) || r.arten.length ? 'x' : '', r.verantwortlich, r.von && r.bis ? 'x' : '', r.erfolg].filter(has).length;
    return { ziel, auftrag, total: ziel + auftrag };
  }

  /* ---------- Storage: IndexedDB, localStorage as fallback ---------- */
  const store = (() => {
    const DB = 'initiativenplanung', OS = 'initiativen', LS = 'initiativenplanung:v1';
    let db = null, mode = 'idb';
    const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    async function open() {
      try {
        if (!('indexedDB' in window)) throw new Error('no idb');
        db = await new Promise((res, rej) => {
          const r = indexedDB.open(DB, 1);
          r.onupgradeneeded = () => r.result.createObjectStore(OS, { keyPath: 'id' });
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
          r.onblocked = () => rej(new Error('blocked'));
        });
      } catch (e) {
        mode = 'ls';
        localStorage.setItem(LS + ':probe', '1');
        localStorage.removeItem(LS + ':probe');
      }
      return mode;
    }
    const lsAll = () => JSON.parse(localStorage.getItem(LS) || '[]');
    return {
      open,
      get mode() { return mode; },
      async all() {
        if (mode === 'ls') return lsAll();
        return req(db.transaction(OS).objectStore(OS).getAll());
      },
      async put(rec) {
        if (mode === 'ls') { const all = lsAll().filter((x) => x.id !== rec.id); all.push(rec); localStorage.setItem(LS, JSON.stringify(all)); return; }
        const tx = db.transaction(OS, 'readwrite'); tx.objectStore(OS).put(rec);
        await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
      },
      async del(id) {
        if (mode === 'ls') { localStorage.setItem(LS, JSON.stringify(lsAll().filter((x) => x.id !== id))); return; }
        const tx = db.transaction(OS, 'readwrite'); tx.objectStore(OS).delete(id);
        await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
      },
    };
  })();

  /* ---------- State ---------- */
  let items = [];
  let current = null;
  let saveTimer = null;
  const view = $('#view');
  const list = $('#ilist');
  const saveStatus = $('#save-status');

  const byId = (id) => items.find((x) => x.id === id);
  const sorted = () => items.slice().sort((a, b) => a.created.localeCompare(b.created));

  function setSave(text, isError) {
    saveStatus.textContent = text;
    saveStatus.classList.toggle('is-error', !!isError);
  }

  async function persist(rec) {
    rec.updated = new Date().toISOString();
    try {
      await store.put(rec);
      setSave('Gespeichert um ' + fmtTime.format(new Date()));
    } catch (e) {
      setSave('Speichern fehlgeschlagen. Der Browserspeicher ist eventuell voll: Daten sichern und große Dateien entfernen.', true);
      throw e;
    }
  }
  function scheduleSave() {
    setSave('Wird gespeichert …');
    clearTimeout(saveTimer);
    const rec = current;
    saveTimer = setTimeout(() => persist(rec).catch(() => {}), 400);
  }

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;
  function toast(msg, action) {
    clearTimeout(toastTimer);
    toastEl.innerHTML = '';
    const p = document.createElement('span'); p.textContent = msg; toastEl.append(p);
    if (action) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.textContent = action.label;
      b.addEventListener('click', () => { toastEl.hidden = true; action.run(); });
      toastEl.append(b);
    }
    toastEl.hidden = false;
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, action ? 8000 : 4500);
  }

  /* ---------- List pane ---------- */
  function renderList() {
    list.removeAttribute('aria-busy');
    const all = sorted();
    $('#pane-count').textContent = all.length === 1 ? '1 erfasst' : all.length + ' erfasst';
    if (!all.length) {
      list.innerHTML = '';
      return;
    }
    list.innerHTML = all.map((r) => `<li><a href="#i=${esc(r.id)}" data-id="${esc(r.id)}"${current && current.id === r.id ? ' aria-current="page"' : ''}>
      <span class="ilist__title">${esc(r.titel || 'Ohne Namen')}</span>
      <span class="ilist__meta"><span>${esc(r.verantwortlich || 'Niemand zugewiesen')}</span><span class="num">${Number.isFinite(r.ertrag) ? esc(fmtEurShort(r.ertrag)) : ''}</span></span>
    </a></li>`).join('');
  }
  function updateListItem(r) {
    const a = list.querySelector(`a[data-id="${CSS.escape(r.id)}"]`);
    if (!a) return renderList();
    a.querySelector('.ilist__title').textContent = r.titel || 'Ohne Namen';
    const meta = a.querySelectorAll('.ilist__meta span');
    meta[0].textContent = r.verantwortlich || 'Niemand zugewiesen';
    meta[1].textContent = Number.isFinite(r.ertrag) ? fmtEurShort(r.ertrag) : '';
  }

  /* ---------- Views: empty, error, sheet ---------- */
  function renderEmpty() {
    current = null;
    view.innerHTML = `<div class="state">
      <h1>Noch keine Initiative erfasst</h1>
      <p>Lege die erste Sales-Initiative an: Ziel und Selektion, Vertriebsauftrag und Unterlagen. Alles bleibt in diesem Browser gespeichert, bis du es als Datei sicherst.</p>
      <button class="btn" type="button" data-new>Erste Initiative anlegen</button>
    </div>`;
    $('[data-new]', view).addEventListener('click', createNew);
    renderList();
  }
  function renderError(err) {
    view.innerHTML = `<div class="state state--error">
      <h1>Der Browser lässt keine Speicherung zu</h1>
      <p>Weder IndexedDB noch localStorage sind verfügbar, deshalb kann nichts gesichert werden. Das passiert oft im privaten Modus oder wenn Cookies und Website-Daten blockiert sind. Öffne die Datei in einem normalen Fenster von Chrome, Edge oder Firefox.</p>
      <p><code>${esc(err && err.message ? err.message : String(err))}</code></p>
    </div>`;
    list.innerHTML = '';
    list.removeAttribute('aria-busy');
    $('#pane-count').textContent = '';
    ['#new-initiative', '#present', '#export-toggle'].forEach((s) => { $(s).disabled = true; });
  }

  function renderSheet(r) {
    current = r;
    view.innerHTML = '';
    view.append($('#tpl-sheet').content.cloneNode(true));
    const form = $('#sheet-form');
    const art = $('#f-art');
    art.insertAdjacentHTML('beforeend', ARTEN.map((a, i) => `<label class="chip"><input type="checkbox" name="arten" value="${esc(a)}" id="art-${i}"${r.arten.includes(a) ? ' checked' : ''}><span>${esc(a)}</span></label>`).join(''));

    ['titel', 'ziel', 'zielgruppe', 'selektion', 'vziel', 'ansprache', 'verantwortlich', 'von', 'bis', 'erfolg', 'notiz'].forEach((k) => { form.elements[k].value = r[k] || ''; });
    form.elements.kunden.value = Number.isFinite(r.kunden) ? fmtInt.format(r.kunden) : '';
    form.elements.ertrag.value = Number.isFinite(r.ertrag) ? fmtInt.format(r.ertrag) : '';

    form.addEventListener('input', onInput);
    form.addEventListener('change', onInput);
    form.addEventListener('submit', (e) => e.preventDefault());
    form.elements.kunden.addEventListener('blur', () => validateNumber('kunden', true));
    form.elements.ertrag.addEventListener('blur', () => validateNumber('ertrag', true));

    $('#present-one').addEventListener('click', () => startPresentation('one'));
    $('#delete').addEventListener('click', removeCurrent);
    $('#duplicate').addEventListener('click', duplicateCurrent);
    bindFiles();
    bindLinks();
    renderFiles();
    renderLinks();
    refreshSummary();
    renderList();
    document.title = (r.titel || 'Neue Initiative') + ' | Initiativenplanung';
  }

  function validateNumber(key, onBlur) {
    const form = $('#sheet-form');
    const input = form.elements[key];
    const help = input.parentElement.querySelector('.help');
    const p = parseNumber(input.value);
    const intOnly = key === 'kunden';
    const bad = !p.ok || (p.value !== null && (p.value < 0 || (intOnly && !Number.isInteger(p.value))));
    if (bad) {
      if (onBlur || input.getAttribute('aria-invalid') === 'true') {
        input.setAttribute('aria-invalid', 'true');
        help.classList.add('is-error');
        help.textContent = intOnly ? 'Bitte eine ganze Zahl eingeben, zum Beispiel 1.250.' : 'Bitte einen Betrag in Euro eingeben, zum Beispiel 250.000 oder 1,5 Mio.';
      }
      return false;
    }
    input.removeAttribute('aria-invalid');
    help.classList.remove('is-error');
    help.textContent = !intOnly && Number.isFinite(p.value) ? fmtEur.format(p.value) : '';
    current[key] = p.value;
    if (onBlur && p.value !== null) input.value = fmtInt.format(p.value);
    return true;
  }

  function validateDates() {
    const form = $('#sheet-form');
    const help = $('#help-bis');
    const bis = form.elements.bis;
    if (current.von && current.bis && current.bis < current.von) {
      bis.setAttribute('aria-invalid', 'true');
      help.classList.add('is-error');
      help.textContent = 'Das Ende liegt vor dem Beginn. Bitte das Datum prüfen.';
    } else {
      bis.removeAttribute('aria-invalid');
      help.classList.remove('is-error');
      help.textContent = '';
    }
  }

  function onInput(e) {
    const t = e.target;
    if (!t.name || !current) return;
    if (t.name === 'kunden' || t.name === 'ertrag') { validateNumber(t.name, false); }
    else if (t.name === 'arten') { current.arten = $$('input[name="arten"]:checked').map((x) => x.value); }
    else if (t.type === 'checkbox') { return; }
    else { current[t.name] = t.value; }
    if (t.name === 'von' || t.name === 'bis') validateDates();
    if (t.name === 'titel') document.title = (current.titel || 'Neue Initiative') + ' | Initiativenplanung';
    refreshSummary();
    updateListItem(current);
    scheduleSave();
  }

  function refreshSummary() {
    const r = current;
    const pr = progress(r);
    const set = (id, text, figure) => {
      const el = $(id);
      el.textContent = text || 'offen';
      el.className = text ? (figure ? 'figure' : '') : 'is-empty';
    };
    set('#s-ertrag', Number.isFinite(r.ertrag) ? fmtEurShort(r.ertrag) : '', true);
    set('#s-kunden', Number.isFinite(r.kunden) ? fmtInt.format(r.kunden) : '', true);
    set('#s-zeitraum', zeitraumText(r));
    set('#s-fortschritt', pr.total + ' von 10 Feldern');
    const z = $('[data-progress="ziel"]'), a = $('[data-progress="auftrag"]'), u = $('[data-progress="unterlagen"]');
    z.textContent = pr.ziel + ' von 5 ausgefüllt'; z.classList.toggle('is-done', pr.ziel === 5);
    a.textContent = pr.auftrag + ' von 5 ausgefüllt'; a.classList.toggle('is-done', pr.auftrag === 5);
    const nf = r.files.length, nl = r.links.length;
    const parts = [];
    if (nf) parts.push(nf === 1 ? '1 Datei' : nf + ' Dateien');
    if (nl) parts.push(nl === 1 ? '1 Link' : nl + ' Links');
    u.textContent = parts.length ? parts.join(', ') : 'Noch keine Unterlagen';
  }

  /* ---------- Files ---------- */
  function bindFiles() {
    const input = $('#f-files'), drop = $('#drop');
    input.addEventListener('change', () => { addFiles(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
    drop.addEventListener('drop', (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); });
  }
  const readAsDataURL = (file) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(file); });
  async function addFiles(fileList) {
    const help = $('#help-files');
    const rec = current;
    const tooBig = [];
    let added = 0;
    help.classList.remove('is-error');
    help.textContent = 'Dateien werden gelesen …';
    for (const f of Array.from(fileList || [])) {
      if (f.size > MAX_FILE) { tooBig.push(f.name); continue; }
      try {
        const data = await readAsDataURL(f);
        rec.files.push({ id: uid(), name: f.name, type: f.type, size: f.size, data, onSlide: isImage(f) });
        added++;
      } catch (e) { tooBig.push(f.name); }
    }
    if (tooBig.length) { help.classList.add('is-error'); help.textContent = 'Nicht übernommen, größer als 15 MB oder nicht lesbar: ' + tooBig.join(', ') + '. Lege sie in der Ablage ab und füge einen Link hinzu.'; }
    else help.textContent = added ? (added === 1 ? '1 Datei hinzugefügt.' : added + ' Dateien hinzugefügt.') : '';
    if (rec !== current) return;
    renderFiles(); refreshSummary();
    try { await persist(rec); } catch (e) { help.classList.add('is-error'); help.textContent = 'Die Dateien passen nicht mehr in den Browserspeicher. Entferne große Dateien oder verlinke sie.'; }
  }
  function renderFiles() {
    const t = $('#files-table'), body = $('tbody', t);
    t.hidden = !current.files.length;
    body.innerHTML = current.files.map((f) => `<tr data-id="${esc(f.id)}">
      <td>${isImage(f) ? `<img class="thumb" src="${f.data}" alt="" width="48" height="32">` : ''}</td>
      <td class="name"><a class="link" href="${f.data}" download="${esc(f.name)}">${esc(f.name)}</a></td>
      <td class="col-type">${esc(ext(f.name))}</td>
      <td class="col-size num">${esc(fmtSize(f.size))}</td>
      <td>${isImage(f) ? `<input type="checkbox" data-slide aria-label="${esc(f.name)} auf der Folie zeigen"${f.onSlide ? ' checked' : ''}>` : '<span class="visually-hidden">nur Bilder</span>'}</td>
      <td><button class="btn btn--bare" type="button" data-remove>Entfernen</button></td>
    </tr>`).join('');
    $$('tr', body).forEach((tr) => {
      const f = current.files.find((x) => x.id === tr.dataset.id);
      const cb = $('[data-slide]', tr);
      if (cb) cb.addEventListener('change', () => { f.onSlide = cb.checked; scheduleSave(); });
      $('[data-remove]', tr).addEventListener('click', () => {
        const rec = current, idx = rec.files.indexOf(f);
        rec.files.splice(idx, 1);
        renderFiles(); refreshSummary(); scheduleSave();
        toast('„' + f.name + '“ entfernt.', { label: 'Rückgängig', run: () => { rec.files.splice(idx, 0, f); if (rec === current) { renderFiles(); refreshSummary(); } persist(rec).catch(() => {}); } });
      });
    });
  }

  /* ---------- Links ---------- */
  function normaliseUrl(s) {
    s = s.trim();
    if (!s) return null;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
    try { const u = new URL(s); return /^(https?|file|mailto):$/.test(u.protocol) ? u.href : null; } catch (e) { return null; }
  }
  function bindLinks() {
    const name = $('#f-link-name'), url = $('#f-link-url'), help = $('#help-link');
    const add = () => {
      const href = normaliseUrl(url.value);
      if (!href) {
        url.setAttribute('aria-invalid', 'true');
        help.classList.add('is-error');
        help.textContent = 'Die Adresse ist unvollständig. Schreibe sie zum Beispiel als https://intranet.example.com/kampagne.';
        url.focus();
        return;
      }
      url.removeAttribute('aria-invalid');
      help.classList.remove('is-error');
      help.textContent = '';
      current.links.push({ id: uid(), name: name.value.trim() || new URL(href).hostname || href, url: href });
      name.value = ''; url.value = '';
      renderLinks(); refreshSummary(); scheduleSave();
      name.focus();
    };
    $('#link-add').addEventListener('click', add);
    [name, url].forEach((el) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }));
    url.addEventListener('input', () => { if (url.getAttribute('aria-invalid') === 'true' && normaliseUrl(url.value)) { url.removeAttribute('aria-invalid'); help.classList.remove('is-error'); help.textContent = ''; } });
  }
  function renderLinks() {
    const t = $('#links-table'), body = $('tbody', t);
    t.hidden = !current.links.length;
    body.innerHTML = current.links.map((l) => `<tr data-id="${esc(l.id)}">
      <td>${esc(l.name)}</td>
      <td class="name"><a class="link" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url)}</a></td>
      <td><button class="btn btn--bare" type="button" data-remove>Entfernen</button></td>
    </tr>`).join('');
    $$('tr', body).forEach((tr) => {
      $('[data-remove]', tr).addEventListener('click', () => {
        const rec = current, idx = rec.links.findIndex((x) => x.id === tr.dataset.id), l = rec.links[idx];
        rec.links.splice(idx, 1);
        renderLinks(); refreshSummary(); scheduleSave();
        toast('Link „' + l.name + '“ entfernt.', { label: 'Rückgängig', run: () => { rec.links.splice(idx, 0, l); if (rec === current) { renderLinks(); refreshSummary(); } persist(rec).catch(() => {}); } });
      });
    });
  }

  /* ---------- Create, duplicate, delete, route ---------- */
  async function createNew() {
    const r = blank();
    items.push(r);
    try { await persist(r); } catch (e) { items = items.filter((x) => x !== r); toast('Die Initiative konnte nicht angelegt werden: der Browserspeicher ist voll.'); return; }
    go(r.id);
    requestAnimationFrame(() => $('#f-titel') && $('#f-titel').focus());
  }
  async function duplicateCurrent() {
    const src = current;
    const copy = JSON.parse(JSON.stringify(src));
    Object.assign(copy, { id: uid(), titel: (src.titel || 'Ohne Namen') + ' (Kopie)', created: new Date().toISOString() });
    copy.files.forEach((f) => { f.id = uid(); });
    copy.links.forEach((l) => { l.id = uid(); });
    items.push(copy);
    try { await persist(copy); } catch (e) { items = items.filter((x) => x !== copy); toast('Kopie nicht möglich: der Browserspeicher ist voll.'); return; }
    go(copy.id);
    toast('Kopie angelegt.');
  }
  async function removeCurrent() {
    const r = current;
    const all = sorted();
    const idx = all.indexOf(r);
    clearTimeout(saveTimer);
    items = items.filter((x) => x !== r);
    try { await store.del(r.id); } catch (e) { items.push(r); toast('Löschen fehlgeschlagen.'); return; }
    const next = all[idx + 1] || all[idx - 1];
    if (next && next !== r) go(next.id); else { history.replaceState(null, '', location.pathname + location.search); renderEmpty(); }
    toast('„' + (r.titel || 'Ohne Namen') + '“ gelöscht.', { label: 'Rückgängig', run: async () => { items.push(r); await persist(r).catch(() => {}); go(r.id); } });
  }
  function go(id) {
    if (location.hash !== '#i=' + id) location.hash = 'i=' + id;
    else route();
  }
  function route() {
    const m = /^#i=(.+)$/.exec(location.hash);
    const r = m && byId(decodeURIComponent(m[1]));
    if (r) { if (r !== current) renderSheet(r); else renderList(); return; }
    const first = sorted()[0];
    if (first) { history.replaceState(null, '', '#i=' + first.id); renderSheet(first); }
    else renderEmpty();
  }
  window.addEventListener('hashchange', route);
  $('#new-initiative').addEventListener('click', createNew);

  /* ---------- Export menu ---------- */
  const exportToggle = $('#export-toggle'), exportMenu = $('#export-menu');
  function setMenu(open) {
    exportMenu.hidden = !open;
    exportToggle.setAttribute('aria-expanded', String(open));
    if (open) $('button', exportMenu).focus();
  }
  exportToggle.addEventListener('click', () => setMenu(exportMenu.hidden));
  document.addEventListener('click', (e) => { if (!exportMenu.hidden && !e.target.closest('.menu')) setMenu(false); });
  exportMenu.addEventListener('keydown', (e) => {
    const btns = $$('button', exportMenu), i = btns.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); btns[(i + 1) % btns.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); btns[(i - 1 + btns.length) % btns.length].focus(); }
    if (e.key === 'Escape') { setMenu(false); exportToggle.focus(); }
  });
  exportMenu.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-export]');
    if (!b) return;
    setMenu(false);
    const kind = b.dataset.export;
    if (kind === 'json') return exportJSON();
    if (kind === 'import') return $('#import-file').click();
    const scope = await chooseScope(kind);
    if (!scope) return;
    if (kind === 'pptx') exportPPTX(scope, exportToggle);
    if (kind === 'png') exportPNG(scope, exportToggle);
  });

  function download(blobOrUrl, name) {
    const a = document.createElement('a');
    const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const fileStamp = () => new Date().toISOString().slice(0, 10);
  const slug = (s) => (s || 'initiative').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'initiative';

  function exportJSON() {
    if (!items.length) return toast('Es gibt noch nichts zu sichern.');
    const data = { app: 'initiativenplanung', version: 1, exportiert: new Date().toISOString(), initiativen: sorted() };
    download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'initiativen-' + fileStamp() + '.json');
    toast(items.length === 1 ? '1 Initiative gesichert.' : items.length + ' Initiativen gesichert.');
  }
  $('#import-file').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const arr = Array.isArray(data) ? data : data.initiativen;
      if (!Array.isArray(arr)) throw new Error('format');
      let n = 0;
      for (const raw of arr) {
        if (!raw || typeof raw !== 'object' || !raw.id) continue;
        const r = Object.assign(blank(), raw);
        r.arten = Array.isArray(r.arten) ? r.arten : [];
        r.files = Array.isArray(r.files) ? r.files : [];
        r.links = Array.isArray(r.links) ? r.links : [];
        items = items.filter((x) => x.id !== r.id);
        items.push(r);
        await store.put(r);
        n++;
      }
      current = null;
      route();
      toast(n === 1 ? '1 Initiative geladen.' : n + ' Initiativen geladen.');
    } catch (err) {
      toast('Die Datei ließ sich nicht laden. Erwartet wird eine Sicherung aus dieser App (.json).');
    }
  });

  /* ---------- Scope dialog ---------- */
  const dlg = $('#choose');
  function chooseScope(kind) {
    if (!items.length) { toast('Noch keine Initiative erfasst.'); return Promise.resolve(null); }
    if (items.length === 1) return Promise.resolve('one');
    const titles = { present: 'Präsentation starten', pptx: 'Als PowerPoint exportieren', png: 'Folien als Bilder exportieren' };
    const oks = { present: 'Starten', pptx: 'PowerPoint erstellen', png: 'Bilder erstellen' };
    $('#choose-title').textContent = titles[kind];
    $('#choose-ok').textContent = oks[kind];
    $('#choose-one').textContent = current ? 'Nur „' + (current.titel || 'Ohne Namen') + '“' : 'Nur die geöffnete Initiative';
    $('#choose-all').textContent = 'Alle ' + items.length + ' Initiativen mit Übersicht';
    const one = dlg.querySelector('input[value="one"]');
    one.disabled = !current;
    (current ? one : dlg.querySelector('input[value="all"]')).checked = true;
    dlg.returnValue = '';
    dlg.showModal();
    return new Promise((res) => {
      dlg.addEventListener('close', () => res(dlg.returnValue === 'ok' ? new FormData($('#choose-form')).get('scope') : null), { once: true });
    });
  }

  /* ---------- Slides ---------- */
  function scopeItems(scope) { return scope === 'all' ? sorted() : (current ? [current] : sorted().slice(0, 1)); }

  function buildSlides(scope) {
    const recs = scopeItems(scope);
    const slides = [];
    if (scope === 'all' && recs.length > 1) {
      for (let i = 0; i < recs.length; i += 8) slides.push({ kind: 'overview', recs: recs.slice(i, i + 8), all: recs, part: Math.floor(i / 8) });
    }
    recs.forEach((r) => {
      slides.push({ kind: 'cover', r });
      slides.push({ kind: 'ziel', r });
      slides.push({ kind: 'auftrag', r });
      if (r.files.length || r.links.length || has(r.notiz)) slides.push({ kind: 'docs', r });
    });
    return slides;
  }

  const val = (v) => (has(v) ? esc(v) : '<span class="is-empty">Noch nicht erfasst</span>');
  const row = (label, html) => `<div><dt>${esc(label)}</dt><dd>${html}</dd></div>`;

  function scaleHTML(r) {
    const a = parseDay(r.von), b = parseDay(r.bis);
    if (!a || !b || b < a) return '';
    const start = new Date(a.getFullYear(), a.getMonth(), 1);
    const end = new Date(b.getFullYear(), b.getMonth() + 1, 1);
    let months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
    const step = months > 18 ? 3 : 1;
    const cols = Math.ceil(months / step);
    const total = end - start;
    const from = ((a - start) / total) * 100;
    const span = Math.max(1, ((b - a + 86400000) / total) * 100);
    const labels = [];
    for (let i = 0; i < cols; i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i * step, 1);
      labels.push(`<span>${esc(fmtMonthShort.format(d).replace('.', ''))}${d.getMonth() === 0 || i === 0 ? ' ' + d.getFullYear() : ''}</span>`);
    }
    return `<div class="scale" role="img" aria-label="Zeitraum ${esc(zeitraumText(r, true))}"><div class="scale__track" style="--cols:${cols}">${labels.join('')}<i class="scale__bar" style="--from:${from.toFixed(2)}%;--span:${span.toFixed(2)}%"></i></div></div>`;
  }

  function slideHTML(s, n, total) {
    const foot = (left) => `<div class="slide__foot"><span>${esc(left)}</span><span class="num">${n} / ${total}</span></div>`;
    const r = s.r;
    if (s.kind === 'overview') {
      const sum = (k) => s.all.reduce((acc, x) => acc + (Number.isFinite(x[k]) ? x[k] : 0), 0);
      const last = s.part === Math.ceil(s.all.length / 8) - 1;
      return `<section class="slide">
        <div class="slide__head"><h2>Initiativen im Überblick</h2><p class="slide__crumb">${s.all.length} Initiativen</p></div>
        <div class="slide__body" data-fit style="--fs:28px">
          <table class="otable"><thead><tr><th>Initiative</th><th>Verantwortlich</th><th>Zeitraum</th><th class="r">Kunden</th><th class="r">Ertragspotential</th></tr></thead>
          <tbody>${s.recs.map((x) => `<tr><td>${esc(x.titel || 'Ohne Namen')}</td><td>${val(x.verantwortlich)}</td><td>${val(zeitraumText(x))}</td><td class="r num">${Number.isFinite(x.kunden) ? fmtInt.format(x.kunden) : ''}</td><td class="r num">${Number.isFinite(x.ertrag) ? esc(fmtEurShort(x.ertrag)) : ''}</td></tr>`).join('')}</tbody>
          ${last ? `<tfoot><tr><td colspan="3">Summe der erfassten Werte</td><td class="r num">${fmtInt.format(sum('kunden'))}</td><td class="r num">${esc(fmtEurShort(sum('ertrag')))}</td></tr></tfoot>` : ''}
          </table>
        </div>${foot('Initiativenplanung Vertrieb')}</section>`;
    }
    if (s.kind === 'cover') {
      return `<section class="slide slide--cover">
        <div><h1 data-fit-head>${esc(r.titel || 'Ohne Namen')}</h1>${has(r.ziel) ? `<p class="cover__goal">${esc(r.ziel)}</p>` : ''}</div>
        <dl>${row('Verantwortlich', esc(r.verantwortlich || 'offen'))}${row('Zeitraum', esc(zeitraumText(r) || 'offen'))}${row('Ertragspotential', esc(Number.isFinite(r.ertrag) ? fmtEurShort(r.ertrag) : 'offen'))}</dl>
      </section>`;
    }
    if (s.kind === 'ziel') {
      return `<section class="slide slide--split">
        <div class="slide__head"><h2>Ziel und Selektion</h2><p class="slide__crumb">${esc(r.titel || 'Ohne Namen')}</p></div>
        <div class="slide__body">
          <dl class="srows" data-fit>${row('Ziel', val(r.ziel))}${row('Zielgruppe', val(r.zielgruppe))}${row('Selektionskriterien', val(r.selektion))}</dl>
          <dl class="figs">${`<div><dt>Kundenanzahl</dt><dd${Number.isFinite(r.kunden) ? '' : ' class="is-empty"'}>${Number.isFinite(r.kunden) ? fmtInt.format(r.kunden) : 'Noch nicht erfasst'}</dd></div>`}${`<div><dt>Ertragspotential</dt><dd${Number.isFinite(r.ertrag) ? '' : ' class="is-empty"'}>${Number.isFinite(r.ertrag) ? esc(fmtEurShort(r.ertrag)) : 'Noch nicht erfasst'}</dd></div>`}</dl>
        </div>${foot('Initiativenplanung Vertrieb')}</section>`;
    }
    if (s.kind === 'auftrag') {
      const ways = r.arten.length ? `<div class="ways">${r.arten.map((a) => `<span>${esc(a)}</span>`).join('')}</div>` : '';
      const ansprache = has(r.ansprache) || ways ? `${has(r.ansprache) ? `<div>${esc(r.ansprache)}</div>` : ''}${ways ? `<div class="ways-wrap">${ways}</div>` : ''}` : val('');
      const zeit = zeitraumText(r, true);
      return `<section class="slide">
        <div class="slide__head"><h2>Vertriebsauftrag</h2><p class="slide__crumb">${esc(r.titel || 'Ohne Namen')}</p></div>
        <div class="slide__body">
          <dl class="srows" data-fit>${row('Vertriebsziel', val(r.vziel))}${row('Ansprache', ansprache)}${row('Verantwortlich', val(r.verantwortlich))}${row('Zeitraum', (zeit ? esc(zeit) : val('')) + scaleHTML(r))}${row('Erfolgskriterien', val(r.erfolg))}</dl>
        </div>${foot('Initiativenplanung Vertrieb')}</section>`;
    }
    if (s.kind === 'docs') {
      const imgs = r.files.filter((f) => isImage(f) && f.onSlide).slice(0, 3);
      const others = r.files.filter((f) => !imgs.includes(f));
      const listItems = others.map((f) => `<li>${esc(f.name)}<small>${esc(ext(f.name))}, ${esc(fmtSize(f.size))}</small></li>`)
        .concat(r.links.map((l) => `<li>${esc(l.name)}<small>${esc(l.url)}</small></li>`));
      return `<section class="slide slide--docs">
        <div class="slide__head"><h2>Unterstützende Unterlagen</h2><p class="slide__crumb">${esc(r.titel || 'Ohne Namen')}</p></div>
        <div class="slide__body${imgs.length ? '' : ' slide__body--plain'}">
          ${imgs.length ? `<div class="docs" style="--imgs:${imgs.length}">${imgs.map((f) => `<figure><img src="${f.data}" alt="${esc(f.name)}"><figcaption>${esc(f.name)}</figcaption></figure>`).join('')}</div>` : ''}
          <div>${listItems.length ? `<ul class="dlist">${listItems.join('')}</ul>` : ''}${has(r.notiz) ? `<p class="docs-note">${esc(r.notiz)}</p>` : ''}</div>
        </div>${foot('Initiativenplanung Vertrieb')}</section>`;
    }
    return '';
  }

  function fitSlide(root) {
    $$('[data-fit]', root).forEach((el) => {
      let fs = parseFloat(getComputedStyle(el).getPropertyValue('--fs')) || 30;
      let guard = 0;
      while (el.scrollHeight > el.clientHeight + 1 && fs > 16 && guard++ < 40) { fs -= 1; el.style.setProperty('--fs', fs + 'px'); }
    });
    const h = $('[data-fit-head]', root);
    if (h) {
      let fs = parseFloat(getComputedStyle(h).fontSize) || 128, guard = 0;
      const lh = (parseFloat(getComputedStyle(h).lineHeight) || fs) / fs;
      while (h.scrollHeight > 3 * lh * fs + 4 && fs > 64 && guard++ < 40) { fs -= 4; h.style.fontSize = fs + 'px'; }
    }
  }

  /* ---------- Presentation ---------- */
  const deck = $('#deck'), stage = $('#deck-stage'), layout = $('.layout'), bar = $('.bar');
  let deckSlides = [], deckIndex = 0, deckScope = 'one', returnFocus = null, idleTimer = null, wentFullscreen = false;

  function sizeDeck() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.setProperty('--deck-scale', s.toFixed(4));
  }
  function showSlide(i) {
    deckIndex = Math.max(0, Math.min(deckSlides.length - 1, i));
    stage.innerHTML = slideHTML(deckSlides[deckIndex], deckIndex + 1, deckSlides.length);
    fitSlide(stage);
    $('#deck-count').textContent = (deckIndex + 1) + ' / ' + deckSlides.length;
    $('#deck-prev').disabled = deckIndex === 0;
    $('#deck-next').disabled = deckIndex === deckSlides.length - 1;
  }
  function wake() {
    deck.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => deck.classList.add('is-idle'), 2500);
  }
  async function startPresentation(forced) {
    const scope = forced || await chooseScope('present');
    if (!scope) return;
    clearTimeout(saveTimer);
    if (current) await persist(current).catch(() => {});
    deckScope = scope;
    deckSlides = buildSlides(scope);
    if (!deckSlides.length) return toast('Noch keine Initiative erfasst.');
    returnFocus = document.activeElement;
    await document.fonts.ready;
    deck.hidden = false;
    layout.inert = true; bar.inert = true;
    sizeDeck();
    showSlide(0);
    deck.tabIndex = -1;
    deck.focus();
    wake();
    wentFullscreen = false;
    if (deck.requestFullscreen) {
      try { await deck.requestFullscreen({ navigationUI: 'hide' }); wentFullscreen = true; } catch (e) { /* stays as a full-window overlay */ }
    }
  }
  function closePresentation() {
    if (deck.hidden) return;
    deck.hidden = true;
    stage.innerHTML = '';
    layout.inert = false; bar.inert = false;
    clearTimeout(idleTimer);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (returnFocus && returnFocus.focus) returnFocus.focus();
  }
  $('#present').addEventListener('click', () => startPresentation());
  $('#deck-prev').addEventListener('click', () => showSlide(deckIndex - 1));
  $('#deck-next').addEventListener('click', () => showSlide(deckIndex + 1));
  $('#deck-close').addEventListener('click', closePresentation);
  $('#deck-png').addEventListener('click', (e) => exportPNG(deckScope, e.currentTarget, deckIndex));
  $('#deck-pptx').addEventListener('click', (e) => exportPPTX(deckScope, e.currentTarget));
  stage.addEventListener('click', () => { if (deckIndex < deckSlides.length - 1) showSlide(deckIndex + 1); });
  deck.addEventListener('mousemove', wake);
  deck.addEventListener('focusin', wake);
  window.addEventListener('resize', () => { if (!deck.hidden) sizeDeck(); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && wentFullscreen && !deck.hidden) closePresentation(); });
  document.addEventListener('keydown', (e) => {
    if (deck.hidden) return;
    if (e.target.closest && e.target.closest('.deck__bar') && (e.key === 'Enter' || e.key === ' ')) return;
    const k = e.key;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); showSlide(deckIndex + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); showSlide(deckIndex - 1); }
    else if (k === 'Home') { e.preventDefault(); showSlide(0); }
    else if (k === 'End') { e.preventDefault(); showSlide(deckSlides.length - 1); }
    else if (k === 'Escape') { e.preventDefault(); closePresentation(); }
    wake();
  });

  /* ---------- Busy buttons ---------- */
  async function busy(btn, label, fn) {
    const old = btn.innerHTML;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    const t = setTimeout(() => { btn.innerHTML = `<span class="spinner keep-motion" aria-hidden="true"></span>${esc(label)}`; }, 200);
    const hadFocus = document.activeElement === btn;
    try { await fn(); } finally {
      clearTimeout(t); btn.innerHTML = old; btn.disabled = false; btn.removeAttribute('aria-busy');
      if (hadFocus || document.activeElement === document.body) btn.focus();
    }
  }

  /* ---------- PNG export ---------- */
  const host = $('#render-host');
  async function renderToPng(s, n, total) {
    host.innerHTML = slideHTML(s, n, total);
    const node = host.firstElementChild;
    fitSlide(host);
    const opts = { width: 1920, height: 1080, pixelRatio: 1, cacheBust: false };
    try { return await window.htmlToImage.toPng(node, opts); }
    catch (e) { return window.htmlToImage.toPng(node, Object.assign({ skipFonts: true }, opts)); }
  }
  async function exportPNG(scope, btn, onlyIndex) {
    if (!window.htmlToImage) return toast('Der Bildexport ist nicht geladen. Bitte die Seite neu laden.');
    const slides = buildSlides(scope);
    if (!slides.length) return toast('Noch keine Initiative erfasst.');
    await busy(btn, 'Bilder werden erstellt', async () => {
      await document.fonts.ready;
      try {
        const base = scope === 'all' ? 'initiativen' : slug(scopeItems(scope)[0].titel);
        if (Number.isInteger(onlyIndex)) {
          download(await renderToPng(slides[onlyIndex], onlyIndex + 1, slides.length), `${base}-folie-${onlyIndex + 1}.png`);
          return;
        }
        if (slides.length === 1 || !window.JSZip) {
          for (let i = 0; i < slides.length; i++) download(await renderToPng(slides[i], i + 1, slides.length), `${base}-folie-${i + 1}.png`);
        } else {
          const zip = new window.JSZip();
          for (let i = 0; i < slides.length; i++) {
            const url = await renderToPng(slides[i], i + 1, slides.length);
            zip.file(`${base}-folie-${String(i + 1).padStart(2, '0')}.png`, url.split(',')[1], { base64: true });
          }
          download(await zip.generateAsync({ type: 'blob' }), `${base}-folien-${fileStamp()}.zip`);
        }
        toast(slides.length === 1 || Number.isInteger(onlyIndex) ? 'Bild erstellt.' : slides.length + ' Folien als Bilder erstellt (ZIP).');
      } catch (e) {
        toast('Die Bilder ließen sich nicht erstellen. Versuche es in Chrome oder Edge erneut.');
      } finally { host.innerHTML = ''; }
    });
  }

  /* ---------- PowerPoint export (editable text, Loom colours) ---------- */
  function tokenHex(name) {
    const probe = document.createElement('i');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    const cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  const imgSize = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res({ w: im.naturalWidth || 4, h: im.naturalHeight || 3 }); im.onerror = () => res({ w: 4, h: 3 }); im.src = src; });

  async function exportPPTX(scope, btn) {
    if (!window.PptxGenJS) return toast('Der PowerPoint-Export ist nicht geladen. Bitte die Seite neu laden.');
    const slides = buildSlides(scope);
    if (!slides.length) return toast('Noch keine Initiative erfasst.');
    await busy(btn, 'PowerPoint wird erstellt', async () => {
      try {
        const C = { paper: tokenHex('--color-paper'), paper2: tokenHex('--color-paper-2'), ink: tokenHex('--color-ink'), ink2: tokenHex('--color-ink-2'), muted: tokenHex('--color-muted'), rule: tokenHex('--color-rule'), accent: tokenHex('--color-accent'), accentInk: tokenHex('--color-accent-ink') };
        const rootStyle = getComputedStyle(document.documentElement);
        const fontVar = (n, d) => (rootStyle.getPropertyValue(n).trim().replace(/["']/g, '') || d);
        const DISPLAY = fontVar('--pptx-display', 'Georgia'), BODY = fontVar('--pptx-body', 'Calibri');
        const cover = { bg: tokenHex('--cover-bg'), ink: tokenHex('--cover-ink') };
        const pptx = new window.PptxGenJS();
        pptx.layout = 'LAYOUT_WIDE';
        pptx.title = scope === 'all' ? 'Initiativen im Überblick' : (scopeItems(scope)[0].titel || 'Initiative');
        pptx.company = 'Initiativenplanung Vertrieb';
        const W = 13.333, X = 1.0, CW = W - 2 * X;
        const total = slides.length;
        const head = (sl, title, crumb) => {
          sl.addText(title, { x: X, y: 0.55, w: CW * 0.68, h: 0.95, fontFace: DISPLAY, fontSize: 36, color: C.ink, valign: 'bottom', margin: 0 });
          if (crumb) sl.addText(crumb, { x: X + CW * 0.68, y: 0.55, w: CW * 0.32, h: 0.95, fontFace: BODY, fontSize: 13, color: C.muted, align: 'right', valign: 'bottom', margin: 0 });
          sl.addShape('line', { x: X, y: 1.62, w: CW, h: 0, line: { color: C.ink, width: 1.5 } });
        };
        const foot = (sl, n) => {
          sl.addText('Initiativenplanung Vertrieb', { x: X, y: 6.95, w: 6, h: 0.3, fontFace: BODY, fontSize: 10, color: C.muted, margin: 0 });
          sl.addText(`${n} / ${total}`, { x: W - X - 2, y: 6.95, w: 2, h: 0.3, fontFace: BODY, fontSize: 10, color: C.muted, align: 'right', margin: 0 });
        };
        const rowsTable = (sl, rows, x, y, w) => {
          const chars = rows.reduce((a, r) => a + String(r[1] || '').length, 0);
          const fs = chars > 1100 ? 10 : chars > 750 ? 11 : chars > 450 ? 12.5 : 14;
          const border = [{ type: 'none' }, { type: 'none' }, { pt: 0.75, color: C.rule }, { type: 'none' }];
          sl.addTable(rows.map(([l, v]) => [
            { text: l, options: { fontFace: BODY, fontSize: fs - 1.5, color: C.muted, valign: 'top', border } },
            { text: has(v) ? String(v) : 'Noch nicht erfasst', options: { fontFace: BODY, fontSize: fs, color: has(v) ? C.ink : C.muted, valign: 'top', border } },
          ]), { x, y, w, colW: [2.3, w - 2.3], margin: [0.08, 0.12, 0.1, 0], autoPage: false });
        };

        let n = 0;
        for (const s of slides) {
          n++;
          const sl = pptx.addSlide();
          const r = s.r;
          if (s.kind === 'cover') {
            sl.background = { color: cover.bg };
            sl.addText(r.titel || 'Ohne Namen', { x: X, y: 0.7, w: CW * 0.82, h: 2.6, fontFace: DISPLAY, fontSize: 54, color: cover.ink, valign: 'top', fit: 'shrink', margin: 0 });
            if (has(r.ziel)) sl.addText(r.ziel, { x: X, y: 3.35, w: CW * 0.72, h: 1.9, fontFace: BODY, fontSize: 18, color: cover.ink, valign: 'top', fit: 'shrink', margin: 0 });
            sl.addShape('line', { x: X, y: 5.75, w: CW, h: 0, line: { color: cover.ink, width: 1.5 } });
            const cols = [['Verantwortlich', r.verantwortlich || 'offen'], ['Zeitraum', zeitraumText(r) || 'offen'], ['Ertragspotential', Number.isFinite(r.ertrag) ? fmtEurShort(r.ertrag) : 'offen']];
            cols.forEach(([l, v], i) => {
              const cx = X + i * (CW / 3);
              sl.addText([{ text: l, options: { fontSize: 11, breakLine: true } }, { text: v, options: { fontSize: 20 } }], { x: cx, y: 5.9, w: CW / 3 - 0.2, h: 1.0, fontFace: BODY, color: cover.ink, valign: 'top', margin: 0 });
            });
            continue;
          }
          sl.background = { color: C.paper };
          if (s.kind === 'overview') {
            head(sl, 'Initiativen im Überblick', s.all.length + ' Initiativen');
            const border = [{ type: 'none' }, { type: 'none' }, { pt: 0.75, color: C.rule }, { type: 'none' }];
            const hb = [{ type: 'none' }, { type: 'none' }, { pt: 1.5, color: C.ink }, { type: 'none' }];
            const hdr = ['Initiative', 'Verantwortlich', 'Zeitraum', 'Kunden', 'Ertragspotential'].map((t, i) => ({ text: t, options: { fontSize: 11, color: C.muted, border: hb, align: i > 2 ? 'right' : 'left' } }));
            const body = s.recs.map((x) => [x.titel || 'Ohne Namen', x.verantwortlich || '', zeitraumText(x), Number.isFinite(x.kunden) ? fmtInt.format(x.kunden) : '', Number.isFinite(x.ertrag) ? fmtEurShort(x.ertrag) : ''].map((t, i) => ({ text: t, options: { fontSize: 13, color: C.ink, border, align: i > 2 ? 'right' : 'left' } })));
            const last = s.part === Math.ceil(s.all.length / 8) - 1;
            if (last) {
              const sum = (k) => s.all.reduce((a, x) => a + (Number.isFinite(x[k]) ? x[k] : 0), 0);
              body.push([{ text: 'Summe der erfassten Werte', options: { colspan: 3, bold: true, fontSize: 13, color: C.ink, border: hb } }, { text: fmtInt.format(sum('kunden')), options: { bold: true, fontSize: 13, align: 'right', color: C.ink, border: hb } }, { text: fmtEurShort(sum('ertrag')), options: { bold: true, fontSize: 13, align: 'right', color: C.ink, border: hb } }]);
            }
            sl.addTable([hdr].concat(body), { x: X, y: 1.95, w: CW, colW: [CW * 0.3, CW * 0.2, CW * 0.22, CW * 0.11, CW * 0.17], fontFace: BODY, margin: [0.07, 0.1, 0.07, 0], autoPage: false });
          } else if (s.kind === 'ziel') {
            head(sl, 'Ziel und Selektion', r.titel || 'Ohne Namen');
            rowsTable(sl, [['Ziel', r.ziel], ['Zielgruppe', r.zielgruppe], ['Selektionskriterien', r.selektion]], X, 1.95, CW * 0.6, 4.8);
            const fx = X + CW * 0.66, fw = CW * 0.34;
            [['Kundenanzahl', Number.isFinite(r.kunden) ? fmtInt.format(r.kunden) : null], ['Ertragspotential', Number.isFinite(r.ertrag) ? fmtEurShort(r.ertrag) : null]].forEach(([l, v], i) => {
              const fy = 1.95 + i * 2.2;
              sl.addText(l, { x: fx, y: fy, w: fw, h: 0.35, fontFace: BODY, fontSize: 13, color: C.muted, margin: 0 });
              sl.addText(v || 'Noch nicht erfasst', { x: fx, y: fy + 0.35, w: fw, h: 1.3, fontFace: v ? DISPLAY : BODY, fontSize: v ? 48 : 15, color: v ? C.ink : C.muted, valign: 'top', fit: 'shrink', margin: 0 });
              sl.addShape('line', { x: fx, y: fy + 1.85, w: fw, h: 0, line: { color: C.rule, width: 0.75 } });
            });
          } else if (s.kind === 'auftrag') {
            head(sl, 'Vertriebsauftrag', r.titel || 'Ohne Namen');
            const ansprache = [r.ansprache, r.arten.length ? 'Anspracheart: ' + r.arten.join(', ') : ''].filter(has).join('\n');
            const dated = r.von && r.bis && r.bis >= r.von;
            rowsTable(sl, [['Vertriebsziel', r.vziel], ['Ansprache', ansprache], ['Verantwortlich', r.verantwortlich], ['Zeitraum', zeitraumText(r, true)], ['Erfolgskriterien', r.erfolg]], X, 1.95, CW, dated ? 3.9 : 4.8);
            if (dated) {
              const a = parseDay(r.von), b = parseDay(r.bis);
              const start = new Date(a.getFullYear(), a.getMonth(), 1), end = new Date(b.getFullYear(), b.getMonth() + 1, 1);
              const months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
              const step = months > 18 ? 3 : 1, cols = Math.ceil(months / step), totalMs = end - start;
              const sy = 6.05, sh = 0.55, cw = CW / cols;
              for (let i = 0; i < cols; i++) {
                const d = new Date(start.getFullYear(), start.getMonth() + i * step, 1);
                sl.addShape('line', { x: X + i * cw, y: sy, w: 0, h: sh, line: { color: C.rule, width: 0.75 } });
                sl.addText(fmtMonthShort.format(d).replace('.', '') + (d.getMonth() === 0 || i === 0 ? ' ' + d.getFullYear() : ''), { x: X + i * cw + 0.05, y: sy, w: cw - 0.05, h: 0.25, fontFace: 'Consolas', fontSize: 9, color: C.muted, margin: 0 });
              }
              sl.addShape('line', { x: X, y: sy + sh, w: CW, h: 0, line: { color: C.ink, width: 0.75 } });
              const bx = X + ((a - start) / totalMs) * CW, bw = Math.max(0.05, ((b - a + 86400000) / totalMs) * CW);
              sl.addShape('rect', { x: bx, y: sy + sh - 0.17, w: bw, h: 0.1, fill: { color: C.accent }, line: { color: C.accent, width: 0 } });
            }
          } else if (s.kind === 'docs') {
            head(sl, 'Unterstützende Unterlagen', r.titel || 'Ohne Namen');
            const imgs = r.files.filter((f) => isImage(f) && f.onSlide).slice(0, 3);
            const others = r.files.filter((f) => !imgs.includes(f));
            let y = 1.95;
            if (imgs.length) {
              const gap = 0.25, iw = (CW - gap * (imgs.length - 1)) / imgs.length, ih = 3.0;
              for (let i = 0; i < imgs.length; i++) {
                const f = imgs[i];
                const sz = await imgSize(f.data);
                const ratio = sz.w / sz.h;
                let w = iw, h = iw / ratio;
                if (h > ih) { h = ih; w = ih * ratio; }
                sl.addShape('rect', { x: X + i * (iw + gap), y, w: iw, h: ih, fill: { color: C.paper2 }, line: { color: C.paper2, width: 0 } });
                sl.addImage({ data: f.data, x: X + i * (iw + gap), y, w, h });
                sl.addText(f.name, { x: X + i * (iw + gap), y: y + ih + 0.05, w: iw, h: 0.3, fontFace: BODY, fontSize: 10, color: C.muted, margin: 0 });
              }
              y += 3.5;
            }
            const lines = others.map((f) => ({ text: f.name + '  (' + ext(f.name) + ', ' + fmtSize(f.size) + ')', options: { breakLine: true } }))
              .concat(r.links.map((l) => ({ text: l.name + ': ' + l.url, options: { hyperlink: { url: l.url }, breakLine: true, color: C.accent } })));
            if (has(r.notiz)) lines.push({ text: (lines.length ? '\n' : '') + r.notiz, options: { color: C.ink2 } });
            if (lines.length) sl.addText(lines, { x: X, y, w: CW, h: 6.8 - y, fontFace: BODY, fontSize: imgs.length ? 12 : 15, color: C.ink, valign: 'top', fit: 'shrink', paraSpaceAfter: 4, margin: 0 });
          }
          foot(sl, n);
        }
        const name = scope === 'all' ? 'initiativen-' + fileStamp() : slug(scopeItems(scope)[0].titel) + '-' + fileStamp();
        await pptx.writeFile({ fileName: name + '.pptx' });
        toast('PowerPoint mit ' + total + ' Folien erstellt.');
      } catch (e) {
        toast('Die PowerPoint-Datei ließ sich nicht erstellen: ' + (e && e.message ? e.message : 'unbekannter Fehler') + '.');
      }
    });
  }

  /* ---------- Boot ---------- */
  window.addEventListener('beforeunload', () => { if (saveTimer && current) store.put(current).catch(() => {}); });
  (async () => {
    try {
      await store.open();
      items = (await store.all()) || [];
      items.forEach((r) => { r.arten = r.arten || []; r.files = r.files || []; r.links = r.links || []; });
      if (store.mode === 'ls') setSave('Speichert im einfachen Browserspeicher; große Dateien passen hier nicht.');
      route();
    } catch (e) {
      renderError(e);
    }
  })();
})();

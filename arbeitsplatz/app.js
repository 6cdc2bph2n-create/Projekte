(function () {
  'use strict';
  const C = window.PdfCore;

  // Hauptkategorien mit ihren Funktionen. Weitere Module hängen sich über Arbeitsplatz.register() an.
  const G_EDIT = 'PDF bearbeiten', G_CHECK = 'PDF schützen und prüfen', G_READ = 'Text und Tabellen auslesen', G_CONVERT = 'Bilder und PDF';
  const TOOLS = [
    { id: 'verkleinern', group: G_EDIT, label: 'PDF verkleinern', blurb: 'Bilder neu komprimieren und die Datei aufräumen.', keywords: 'komprimieren kleiner dateigröße mail anhang', render: renderCompress },
    { id: 'zusammenfuehren', group: G_EDIT, label: 'PDF zusammenführen', blurb: 'Mehrere PDFs in eine Datei, in beliebiger Reihenfolge.', keywords: 'verbinden kombinieren merge anhängen', render: renderMerge },
    { id: 'extrahieren', group: G_EDIT, label: 'Seiten extrahieren', blurb: 'Gewählte Seiten als neue PDF oder einzeln als ZIP.', keywords: 'trennen teilen split auswählen herauslösen', render: renderExtract },
    { id: 'entsperren', group: G_CHECK, label: 'PDF entsperren', blurb: 'Öffnen-Passwort und Bearbeitungssperren entfernen.', keywords: 'passwort kennwort schutz sperre drucken kopieren', render: renderUnlock },
  ];
  // Gruppen bestimmen die Reihenfolge im Seitenfeld und in der Übersicht. Eine Funktion ohne bekannte Gruppe steht am Ende.
  const CATEGORIES = [
    { id: 'tools', label: 'Tools', intro: 'Werkzeuge für PDF-Dateien und Bilder. Sie laufen vollständig in diesem Browserfenster, nichts wird hochgeladen.', items: TOOLS, groups: [G_EDIT, G_CHECK, G_READ, G_CONVERT] },
    { id: 'informationen', label: 'Informationen', intro: 'Angaben zu Konto, Rechner und Arbeitsumgebung, gesammelt an einer Stelle.', items: [], groups: ['Dieser Rechner', 'Weitergeben'] },
  ];
  const ordered = (cat) => cat.items
    .map((t, i) => [t, i, (cat.groups.indexOf(t.group) + 1 || 99)])
    .sort((a, b) => a[2] - b[2] || a[1] - b[1]).map((x) => x[0]);
  const grouped = (cat) => {
    const out = [];
    for (const t of ordered(cat)) {
      let g = out[out.length - 1];
      if (!g || g.name !== (t.group || '')) { g = { name: t.group || '', items: [] }; out.push(g); }
      g.items.push(t);
    }
    return out;
  };
  const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  const RECENT_KEY = 'arbeitsplatz.zuletzt.v1';
  const recent = {
    get() { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; } },
    add(key) { try { localStorage.setItem(RECENT_KEY, JSON.stringify([key, ...this.get().filter((k) => k !== key)].slice(0, 4))); } catch { /* Speicher gesperrt */ } },
  };
  let navQuery = '';
  const search = (q) => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return CATEGORIES.filter((c) => !c.external).flatMap((c) => ordered(c).map((t) => ({ cat: c, tool: t })))
      .map((r) => {
        const label = fold(r.tool.label), hay = fold([r.tool.label, r.tool.blurb, r.tool.keywords || '', r.tool.group || '', r.cat.label].join(' '));
        if (!words.every((w) => hay.includes(w))) return null;
        return { ...r, score: words.reduce((a, w) => a + (label.startsWith(w) ? 3 : label.includes(w) ? 2 : 1), 0) };
      }).filter(Boolean).sort((a, b) => b.score - a.score);
  };
  const catById = (id) => CATEGORIES.find((c) => c.id === id && !c.external);
  const TOOL = (id) => TOOLS.find((t) => t.id === id);

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const view = $('#view');

  function fmtSize(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' KB';
    return (n / 1024 / 1024).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' MB';
  }
  const pages = (n) => n + (n === 1 ? ' Seite' : ' Seiten');
  const baseName = (name) => name.replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'dokument';

  function errorText(e) {
    if (e instanceof C.NotAPdf) return 'Die Datei ist keine lesbare PDF.';
    if (e instanceof C.PasswordNeeded) return 'Die Datei ist mit einem Passwort geschützt.';
    if (e instanceof C.WrongPassword) return 'Das Passwort stimmt nicht.';
    console.error(e);
    return 'Das hat nicht geklappt: ' + (e && e.message ? e.message : String(e));
  }

  let toastTimer;
  function toast(text) {
    const t = $('#toast');
    t.textContent = text;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 3200);
  }

  // Ergebnis-URLs aufräumen, wenn ein neues Ergebnis entsteht
  const urls = new Map();
  function blobUrl(data, type) {
    const blob = data instanceof Blob ? data : new Blob([data], { type });
    const u = URL.createObjectURL(blob);
    urls.set(u, blob);
    return u;
  }
  function dropUrls() { urls.forEach((_, u) => URL.revokeObjectURL(u)); urls.clear(); }

  // Im Artifact-Rahmen sind Downloads über Links gesperrt. Dort läuft jeder Download-Link über die Fähigkeit „downloads“.
  // Beim lokalen Öffnen der Datei gibt es window.claude nicht, der Link arbeitet dann wie gewohnt.
  document.addEventListener('click', async (e) => {
    const a = e.target.closest && e.target.closest('a[download]');
    if (!a || !window.claude || typeof window.claude.use !== 'function') return;
    e.preventDefault();
    const blob = urls.get(a.href);
    const filename = a.getAttribute('download') || 'datei';
    try {
      const dl = await window.claude.use('downloads');
      if (!dl || !blob) throw new Error('nicht verfügbar');
      try { await dl.save({ filename, data: blob }); }
      catch (err) { if (/declin|abbr|cancel|denied/i.test(String(err && (err.code || err.message)))) throw err; await dl.save({ filename, data: new Uint8Array(await blob.arrayBuffer()) }); }
      toast('Gespeichert: ' + filename);
    } catch (err) {
      toast(/declin|abbr|cancel|denied/i.test(String(err && (err.code || err.message))) ? 'Speichern abgebrochen.' : 'Speichern ist in dieser Ansicht nicht möglich. Bitte Arbeitsplatz.html lokal öffnen.');
    }
  });

  // ---------- Routing ----------
  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const category = catById(parts[0] || 'tools');
    const cat = category ? category.id : null;
    const tool = category ? category.items.find((t) => t.id === parts[1]) || null : null;
    return { cat, category, tool };
  }

  function renderNav(r) {
    $('#catnav').innerHTML = CATEGORIES.map((c) =>
      `<li><a href="${esc(c.external ? c.href : '#/' + c.id)}"${c.id === r.cat ? ' aria-current="page"' : ''}>${esc(c.label)}</a></li>`).join('');
    const cat = r.category || CATEGORIES[0];
    $('#pane-title').textContent = navQuery ? 'Suchergebnis' : cat.label;
    const link = (c, t, no, sub) => `<li><a href="#/${c.id}/${t.id}"${r.tool && r.tool.id === t.id && r.cat === c.id ? ' aria-current="page"' : ''}>
        <span class="toollist__no num">${no}</span>
        <span class="toollist__label">${esc(t.label)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></a></li>`;
    if (navQuery) {
      const hits = search(navQuery);
      $('#toolnav').innerHTML = hits.length
        ? `<ul class="toollist toollist--hits">${hits.map((h) => link(h.cat, h.tool, '→', h.cat.label + (h.tool.group ? ' · ' + h.tool.group : ''))).join('')}</ul>`
        : '<p class="navnone">Nichts gefunden. Probiere ein anderes Wort, z. B. „Seiten“, „Excel“ oder „IP“.</p>';
      return;
    }
    let n = 0;
    $('#toolnav').innerHTML = grouped(cat).map((g) =>
      `<section class="toolgroup">${g.name ? `<h3 class="toolgroup__name">${esc(g.name)}</h3>` : ''}<ul class="toollist">${g.items.map((t) => link(cat, t, String(++n).padStart(2, '0'))).join('')}</ul></section>`).join('');
  }

  function bindSearch() {
    const input = $('#nav-search');
    input.addEventListener('input', () => { navQuery = input.value.trim(); renderNav(route()); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { input.value = ''; navQuery = ''; renderNav(route()); input.blur(); }
      if (e.key === 'Enter') { const first = search(navQuery)[0]; if (first) { location.hash = '#/' + first.cat.id + '/' + first.tool.id; input.value = ''; navQuery = ''; input.blur(); } }
    });
    $('#toolnav').addEventListener('click', (e) => { if (e.target.closest('a') && navQuery) { input.value = ''; navQuery = ''; } });
    document.addEventListener('keydown', (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault(); input.focus(); input.select();
    });
  }

  let lastRoute = '';
  function onRoute() {
    const r = route();
    const key = r.cat + '/' + (r.tool ? r.tool.id : '');
    document.body.dataset.view = r.tool ? 'tool' : 'overview';
    renderNav(r);
    if (key === lastRoute) return;
    const first = lastRoute === '';
    lastRoute = key;
    if (!r.category) { location.hash = '#/tools'; return; }
    if (r.tool) {
      document.title = r.tool.label + ' · Arbeitsplatz';
      recent.add(r.cat + '/' + r.tool.id);
      r.tool.render();
    } else {
      document.title = r.category.label + ' · Arbeitsplatz';
      renderOverview(r.category);
    }
    if (!first) { $('#main').focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }

  // ---------- Bausteine ----------
  function head(tool) {
    const cat = CATEGORIES.find((c) => c.items && c.items.includes(tool)) || CATEGORIES[0];
    return `<header class="toolhead">
      <p class="eyebrow"><a href="#/${cat.id}">${esc(cat.label)}</a>${tool.group ? ` <span aria-hidden="true">/</span> <span>${esc(tool.group)}</span>` : ''}</p>
      <h1>${esc(tool.label)}</h1>
      <p class="lead">${esc(tool.blurb)}</p>
    </header>`;
  }

  function dropzone(id, { multiple = false, label, hint, accept = 'application/pdf,.pdf' }) {
    return `<label class="drop" id="${id}">
      <input type="file" accept="${accept}"${multiple ? ' multiple' : ''}>
      <span class="drop__label">${esc(label)}</span>
      <span class="drop__hint">${esc(hint || 'oder hierher ziehen')}</span>
    </label>`;
  }

  function bindDrop(el, onFiles, match = (f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name), wrong = 'Bitte PDF-Dateien ablegen.') {
    const input = $('input', el);
    input.addEventListener('change', () => { if (input.files.length) onFiles([...input.files]); input.value = ''; });
    el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('is-over'); });
    el.addEventListener('dragleave', (e) => { if (!el.contains(e.relatedTarget)) el.classList.remove('is-over'); });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('is-over');
      const files = [...e.dataTransfer.files].filter(match);
      if (files.length) onFiles(files); else toast(wrong);
    });
  }

  function fileCard(file, extra = '') {
    return `<div class="filecard">
      <div class="filecard__name">${esc(file.name)}</div>
      <div class="filecard__meta"><span class="num">${fmtSize(file.size)}</span>${extra}</div>
      <button class="btn btn--bare" type="button" data-act="reset">Andere Datei</button>
    </div>`;
  }

  async function busy(btn, statusEl, fn) {
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    const label = btn.innerHTML;
    btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>' + label;
    statusEl.classList.remove('is-error');
    try { await C.nextFrame(); return await fn((msg) => { statusEl.textContent = msg + ' …'; }); }
    finally { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = label; }
  }

  function showError(statusEl, e) { statusEl.textContent = errorText(e); statusEl.classList.add('is-error'); }

  function receipt({ rows, figure, figureLabel, href, fileName, note, extra = '' }) {
    return `<section class="receipt" aria-label="Ergebnis">
      ${figure ? `<p class="receipt__figure"><span class="figure">${esc(figure)}</span><span>${esc(figureLabel)}</span></p>` : ''}
      <dl class="receipt__rows">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="num">${esc(v)}</dd></div>`).join('')}</dl>
      ${note ? `<p class="receipt__note">${esc(note)}</p>` : ''}
      <div class="receipt__actions">${href ? `<a class="btn" href="${href}" download="${esc(fileName)}">Herunterladen <span class="btn__sub">${esc(fileName)}</span></a>` : ''}${extra}</div>
    </section>`;
  }

  // ---------- Übersicht ----------
  function renderOverview(cat) {
    let n = 0;
    const row = (t, no) => `<li><a href="#/${cat.id}/${t.id}">
        <span class="index__no num">${no}</span>
        <span class="index__label">${esc(t.label)}</span>
        <span class="index__blurb">${esc(t.blurb)}</span>
        <span class="index__go" aria-hidden="true">→</span></a></li>`;
    const last = recent.get().map((k) => k.split('/')).filter(([c, id]) => c === cat.id).map(([, id]) => cat.items.find((t) => t.id === id)).filter(Boolean);
    view.innerHTML = `<header class="toolhead">
        <p class="eyebrow">Kategorie</p>
        <h1>${esc(cat.label)}</h1>
        <p class="lead">${esc(cat.intro)}</p>
      </header>
      ${last.length ? `<section class="indexgroup indexgroup--recent"><h2>Zuletzt verwendet</h2><ul class="recent">${last.map((t) => `<li><a class="recent__link" href="#/${cat.id}/${t.id}">${esc(t.label)}</a></li>`).join('')}</ul></section>` : ''}
      ${grouped(cat).map((g) => `<section class="indexgroup">${g.name ? `<h2>${esc(g.name)}</h2>` : ''}<ol class="index">${g.items.map((t) => row(t, String(++n).padStart(2, '0'))).join('')}</ol></section>`).join('')}`;
  }

  // ---------- Verkleinern ----------
  const LEVEL_TEXT = {
    schonend: ['Schonend', 'Nur aufräumen. Bilder bleiben unverändert.'],
    empfohlen: ['Empfohlen', 'Bilder auf höchstens 2000 Pixel, gute Qualität.'],
    stark: ['Stark', 'Bilder auf höchstens 1200 Pixel, sichtbar weicher.'],
  };
  const compressState = { file: null, level: 'empfohlen' };

  function renderCompress() {
    dropUrls();
    const t = TOOL('verkleinern'), s = compressState;
    view.innerHTML = head(t) + (s.file ? `
      ${fileCard(s.file)}
      <fieldset class="options">
        <legend>Stärke</legend>
        ${Object.entries(LEVEL_TEXT).map(([k, [name, desc]]) => `<label class="option">
          <input type="radio" name="level" value="${k}"${s.level === k ? ' checked' : ''}>
          <span class="option__name">${name}</span><span class="option__desc">${desc}</span></label>`).join('')}
      </fieldset>
      <div class="actions"><button class="btn" type="button" id="go">Verkleinern</button><p class="status" id="status" role="status" aria-live="polite"></p></div>
      <div id="result"></div>`
      : dropzone('drop', { label: 'PDF auswählen' }));

    if (!s.file) { bindDrop($('#drop'), (files) => { s.file = files[0]; renderCompress(); }); return; }
    $('[data-act="reset"]').addEventListener('click', () => { s.file = null; renderCompress(); });
    $$('input[name="level"]').forEach((r) => r.addEventListener('change', () => { s.level = r.value; $('#result').innerHTML = ''; }));
    $('#go').addEventListener('click', async (e) => {
      const status = $('#status'), result = $('#result');
      result.innerHTML = '';
      dropUrls();
      try {
        await busy(e.currentTarget, status, async (progress) => {
          progress('Datei wird gelesen');
          const { bytes } = await C.openPlain(s.file);
          const out = await C.compress(bytes, s.level, progress);
          const before = s.file.size, after = out.noGain ? before : out.bytes.length;
          const pct = Math.round((1 - after / before) * 100);
          const name = baseName(s.file.name) + '-verkleinert.pdf';
          status.textContent = '';
          const rows = [['Vorher', fmtSize(before)], ['Nachher', fmtSize(after)]];
          if (out.stats.images) rows.push(['Bilder neu komprimiert', out.stats.changed + ' von ' + out.stats.images]);
          result.innerHTML = out.noGain
            ? receipt({ rows, note: 'Diese Datei lässt sich nicht weiter verkleinern. ' + (s.level !== 'stark' ? 'Die Stärke „Stark“ versucht es mit kleineren Bildern.' : 'Sie enthält vermutlich wenig Bildmaterial.') })
            : receipt({ rows, figure: '−' + pct + ' %', figureLabel: 'kleiner', href: blobUrl(out.bytes, 'application/pdf'), fileName: name });
        });
      } catch (err) { showError(status, err); }
    });
  }

  // ---------- Zusammenführen ----------
  const mergeState = { items: [], name: 'zusammengefuehrt', nextId: 1 };

  async function addMergeFiles(files) {
    for (const f of files) {
      const item = { id: mergeState.nextId++, file: f, pages: null, bytes: null, error: null };
      mergeState.items.push(item);
      C.openPlain(f).then(async ({ bytes }) => { item.bytes = bytes; item.pages = await C.pageCount(bytes); })
        .catch((e) => { item.error = e instanceof C.PasswordNeeded ? 'Passwortgeschützt. Zuerst unter „PDF entsperren“ öffnen.' : errorText(e); })
        .finally(() => { if (route().tool?.id === 'zusammenfuehren') drawMergeList(); });
    }
    if (mergeState.items.length === files.length && files.length) mergeState.name = baseName(files[0].name) + '-zusammengefuehrt';
    renderMerge();
  }

  function renderMerge() {
    dropUrls();
    const t = TOOL('zusammenfuehren'), s = mergeState;
    view.innerHTML = head(t) + (s.items.length ? `
      <ol class="stack" id="stack"></ol>
      ${dropzone('drop', { multiple: true, label: 'Weitere PDFs hinzufügen' })}
      <div class="namefield">
        <label for="outname">Dateiname</label>
        <div class="namefield__row"><input class="field" id="outname" value="${esc(s.name)}" autocomplete="off" spellcheck="false"><span class="namefield__ext">.pdf</span></div>
      </div>
      <div class="actions"><button class="btn" type="button" id="go">Zusammenführen</button><p class="status" id="status" role="status" aria-live="polite"></p></div>
      <div id="result"></div>`
      : dropzone('drop', { multiple: true, label: 'PDFs auswählen', hint: 'mindestens zwei, oder hierher ziehen' }));

    bindDrop($('#drop'), addMergeFiles);
    if (!s.items.length) return;
    drawMergeList();
    $('#outname').addEventListener('input', (e) => { s.name = e.target.value; });
    $('#go').addEventListener('click', async (e) => {
      const status = $('#status'), result = $('#result');
      result.innerHTML = '';
      dropUrls();
      const ready = s.items.filter((i) => i.bytes);
      if (s.items.some((i) => !i.bytes && !i.error)) { status.textContent = 'Dateien werden noch gelesen.'; return; }
      if (s.items.some((i) => i.error)) { showError(status, new Error('Bitte zuerst die markierten Dateien entfernen.')); return; }
      if (ready.length < 2) { showError(status, new Error('Es braucht mindestens zwei PDFs.')); return; }
      try {
        await busy(e.currentTarget, status, async (progress) => {
          const out = await C.merge(ready.map((i) => i.bytes), (i, n) => progress('Datei ' + i + ' von ' + n + ' wird übernommen'));
          const total = ready.reduce((a, i) => a + i.pages, 0);
          const name = (baseName(s.name) || 'zusammengefuehrt') + '.pdf';
          status.textContent = '';
          result.innerHTML = receipt({ rows: [['Dateien', String(ready.length)], ['Seiten', String(total)], ['Größe', fmtSize(out.length)]],
            href: blobUrl(out, 'application/pdf'), fileName: name });
        });
      } catch (err) { showError(status, err); }
    });
  }

  function drawMergeList() {
    const list = $('#stack');
    if (!list) return;
    const s = mergeState;
    list.innerHTML = s.items.map((it, i) => `<li class="stack__item${it.error ? ' is-error' : ''}" draggable="true" data-id="${it.id}">
      <span class="stack__grip" aria-hidden="true"></span>
      <span class="stack__no num">${i + 1}</span>
      <span class="stack__name">${esc(it.file.name)}</span>
      <span class="stack__meta">${it.error ? esc(it.error) : it.pages == null ? 'wird gelesen …' : `<span class="num">${pages(it.pages)}</span> · <span class="num">${fmtSize(it.file.size)}</span>`}</span>
      <span class="stack__tools">
        <button class="btn btn--bare" type="button" data-move="-1" aria-label="${esc(it.file.name)} nach oben"${i === 0 ? ' disabled' : ''}>↑</button>
        <button class="btn btn--bare" type="button" data-move="1" aria-label="${esc(it.file.name)} nach unten"${i === s.items.length - 1 ? ' disabled' : ''}>↓</button>
        <button class="btn btn--bare" type="button" data-remove aria-label="${esc(it.file.name)} entfernen">Entfernen</button>
      </span></li>`).join('');

    $$('.stack__item', list).forEach((li) => {
      const id = +li.dataset.id;
      const idx = () => s.items.findIndex((x) => x.id === id);
      $$('[data-move]', li).forEach((b) => b.addEventListener('click', () => {
        const i = idx(), j = i + +b.dataset.move;
        [s.items[i], s.items[j]] = [s.items[j], s.items[i]];
        drawMergeList();
        $(`.stack__item[data-id="${id}"] [data-move="${b.dataset.move}"]`)?.focus();
      }));
      $('[data-remove]', li).addEventListener('click', () => {
        s.items.splice(idx(), 1);
        if (s.items.length) { drawMergeList(); } else renderMerge();
      });
      li.addEventListener('dragstart', (e) => { li.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/x-stack', String(id)); });
      li.addEventListener('dragend', () => li.classList.remove('is-dragging'));
      li.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('text/x-stack')) { e.preventDefault(); li.classList.add('is-target'); } });
      li.addEventListener('dragleave', () => li.classList.remove('is-target'));
      li.addEventListener('drop', (e) => {
        const from = +e.dataTransfer.getData('text/x-stack');
        if (!from) return;
        e.preventDefault();
        const i = s.items.findIndex((x) => x.id === from), j = idx();
        const [m] = s.items.splice(i, 1);
        s.items.splice(j, 0, m);
        drawMergeList();
      });
    });
  }

  // ---------- Seiten extrahieren ----------
  const extractState = { file: null, bytes: null, count: 0, selected: new Set(), mode: 'single', preview: null, error: null };

  async function loadExtract(file) {
    const s = extractState;
    s.preview?.loadingTask?.destroy?.();
    Object.assign(s, { file, bytes: null, count: 0, selected: new Set(), preview: null, error: null });
    renderExtract();
    try {
      const { bytes } = await C.openPlain(file);
      s.bytes = bytes;
      s.count = await C.pageCount(bytes);
    } catch (e) {
      s.error = e instanceof C.PasswordNeeded ? 'Die Datei ist mit einem Passwort geschützt. Bitte zuerst unter „PDF entsperren“ öffnen.' : errorText(e);
    }
    if (s.file === file && route().tool?.id === 'extrahieren') renderExtract();
  }

  function renderExtract() {
    dropUrls();
    const t = TOOL('extrahieren'), s = extractState;
    if (!s.file) {
      view.innerHTML = head(t) + dropzone('drop', { label: 'PDF auswählen' });
      bindDrop($('#drop'), (f) => loadExtract(f[0]));
      return;
    }
    const loading = !s.bytes && !s.error;
    view.innerHTML = head(t) + fileCard(s.file, s.count ? ` · <span class="num">${pages(s.count)}</span>` : '') + (s.error
      ? `<p class="status is-error">${esc(s.error)}</p>`
      : loading ? '<p class="status">Datei wird gelesen …</p>' : `
      <div class="pickbar">
        <div class="pickbar__range">
          <label for="ranges">Seiten</label>
          <input class="field field--num" id="ranges" placeholder="z. B. 1–3, 5, 8–" autocomplete="off" spellcheck="false" aria-describedby="ranges-help">
          <p class="help" id="ranges-help">Auf Vorschauen klicken oder Bereiche eintippen.</p>
        </div>
        <div class="pickbar__quick">
          <button class="btn btn--quiet" type="button" data-sel="all">Alle</button>
          <button class="btn btn--quiet" type="button" data-sel="none">Keine</button>
          <button class="btn btn--quiet" type="button" data-sel="invert">Umkehren</button>
        </div>
      </div>
      <ol class="thumbs" id="thumbs">${Array.from({ length: s.count }, (_, i) => `<li>
        <label class="thumb"><input type="checkbox" value="${i}"${s.selected.has(i) ? ' checked' : ''}>
          <span class="thumb__page"><canvas aria-hidden="true"></canvas></span>
          <span class="thumb__no num">${i + 1}</span></label></li>`).join('')}</ol>
      <fieldset class="options options--inline">
        <legend>Ausgabe</legend>
        <label class="option"><input type="radio" name="mode" value="single"${s.mode === 'single' ? ' checked' : ''}><span class="option__name">Eine PDF</span><span class="option__desc">Alle gewählten Seiten in einer Datei.</span></label>
        <label class="option"><input type="radio" name="mode" value="each"${s.mode === 'each' ? ' checked' : ''}><span class="option__name">Jede Seite einzeln</span><span class="option__desc">Eine PDF je Seite, gesammelt in einer ZIP-Datei.</span></label>
      </fieldset>
      <div class="actions"><button class="btn" type="button" id="go"></button><p class="status" id="status" role="status" aria-live="polite"></p></div>
      <div id="result"></div>`);

    $('[data-act="reset"]').addEventListener('click', () => { s.preview?.loadingTask?.destroy?.(); Object.assign(s, { file: null, bytes: null, preview: null }); renderExtract(); });
    if (loading || s.error) return;

    const ranges = $('#ranges'), help = $('#ranges-help');
    const sync = (fromInput) => {
      $$('#thumbs input').forEach((cb) => { cb.checked = s.selected.has(+cb.value); });
      if (!fromInput) ranges.value = C.formatRanges(s.selected);
      const n = s.selected.size;
      $('#go').textContent = n ? (n === 1 ? '1 Seite extrahieren' : n + ' Seiten extrahieren') : 'Seiten extrahieren';
      $('#go').disabled = !n;
      $('#result').innerHTML = '';
    };
    ranges.addEventListener('input', () => {
      if (!ranges.value.trim()) { s.selected.clear(); help.textContent = 'Auf Vorschauen klicken oder Bereiche eintippen.'; help.classList.remove('is-error'); ranges.removeAttribute('aria-invalid'); sync(true); return; }
      try {
        s.selected = new Set(C.parseRanges(ranges.value, s.count));
        help.textContent = s.selected.size === 1 ? '1 Seite gewählt.' : s.selected.size + ' Seiten gewählt.';
        help.classList.remove('is-error'); ranges.removeAttribute('aria-invalid');
        sync(true);
      } catch (e) { help.textContent = e.message; help.classList.add('is-error'); ranges.setAttribute('aria-invalid', 'true'); }
    });
    ranges.addEventListener('blur', () => { if (!ranges.getAttribute('aria-invalid')) ranges.value = C.formatRanges(s.selected); });
    $$('#thumbs input').forEach((cb) => cb.addEventListener('change', () => {
      cb.checked ? s.selected.add(+cb.value) : s.selected.delete(+cb.value);
      help.textContent = 'Auf Vorschauen klicken oder Bereiche eintippen.'; help.classList.remove('is-error'); ranges.removeAttribute('aria-invalid');
      sync(false);
    }));
    $$('[data-sel]').forEach((b) => b.addEventListener('click', () => {
      const all = Array.from({ length: s.count }, (_, i) => i);
      if (b.dataset.sel === 'all') s.selected = new Set(all);
      if (b.dataset.sel === 'none') s.selected = new Set();
      if (b.dataset.sel === 'invert') s.selected = new Set(all.filter((i) => !s.selected.has(i)));
      sync(false);
    }));
    $$('input[name="mode"]').forEach((r) => r.addEventListener('change', () => { s.mode = r.value; $('#result').innerHTML = ''; }));
    sync(false);
    drawThumbs();

    $('#go').addEventListener('click', async (e) => {
      const status = $('#status'), result = $('#result');
      result.innerHTML = '';
      dropUrls();
      const idx = [...s.selected].sort((a, b) => a - b);
      const stem = baseName(s.file.name);
      try {
        await busy(e.currentTarget, status, async (progress) => {
          let href, name, size;
          if (s.mode === 'each') {
            const zip = await C.extractEach(s.bytes, idx, stem, (i, n) => progress('Seite ' + i + ' von ' + n));
            href = blobUrl(zip); name = stem + '-seiten.zip'; size = zip.size;
          } else {
            progress('Seiten werden übernommen');
            const out = await C.extract(s.bytes, idx);
            const label = C.formatRanges(idx).replace(/–/g, '-').replace(/,\s*/g, '_');
            href = blobUrl(out, 'application/pdf'); name = stem + '-seiten-' + (label.length > 40 ? 'auswahl' : label) + '.pdf'; size = out.length;
          }
          status.textContent = '';
          result.innerHTML = receipt({ rows: [['Seiten', C.formatRanges(idx)], ['Dateien', s.mode === 'each' ? idx.length + ' in einer ZIP' : '1'], ['Größe', fmtSize(size)]], href, fileName: name });
        });
      } catch (err) { showError(status, err); }
    });
  }

  async function drawThumbs() {
    const s = extractState, file = s.file;
    const canvases = $$('#thumbs canvas');
    let pdf;
    try {
      pdf = s.preview || (s.preview = await C.openPreview(s.bytes));
    } catch (e) {
      console.warn('Vorschau nicht verfügbar', e);
      $('#thumbs')?.classList.add('is-plain');
      return;
    }
    if (s.file !== file) return;
    const width = canvases[0]?.parentElement.clientWidth || 140;
    const queue = [];
    let running = 0;
    const pump = () => {
      while (running < 2 && queue.length) {
        const [i, c] = queue.shift();
        running++;
        C.renderThumb(pdf, i + 1, c, width).catch(() => {}).finally(() => { c.parentElement.classList.add('is-drawn'); running--; pump(); });
      }
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const i = canvases.indexOf(en.target);
        if (s.file === file && document.contains(en.target)) { queue.push([i, en.target]); pump(); }
      });
    }, { rootMargin: '400px 0px' });
    canvases.forEach((c) => io.observe(c));
  }

  // ---------- Entsperren ----------
  const unlockState = { file: null, bytes: null, info: null, error: null };

  async function loadUnlock(file) {
    const s = unlockState;
    Object.assign(s, { file, bytes: null, info: null, error: null });
    renderUnlock();
    try {
      s.bytes = new Uint8Array(await file.arrayBuffer());
      s.info = await C.inspect(s.bytes);
    } catch (e) { s.error = errorText(e); }
    if (s.file === file && route().tool?.id === 'entsperren') renderUnlock();
  }

  function renderUnlock() {
    dropUrls();
    const t = TOOL('entsperren'), s = unlockState;
    if (!s.file) {
      view.innerHTML = head(t) + dropzone('drop', { label: 'PDF auswählen' }) +
        '<p class="fineprint">Nur für Dateien verwenden, die Sie bearbeiten dürfen. Ohne das richtige Öffnen-Passwort lässt sich eine verschlüsselte PDF nicht öffnen.</p>';
      bindDrop($('#drop'), (f) => loadUnlock(f[0]));
      return;
    }
    let body;
    if (s.error) body = `<p class="status is-error">${esc(s.error)}</p>`;
    else if (!s.info) body = '<p class="status">Datei wird geprüft …</p>';
    else if (!s.info.encrypted) body = `<div class="verdict"><p class="verdict__title">Nicht geschützt</p><p>Diese PDF hat weder Passwort noch Bearbeitungssperre. Es gibt nichts zu entsperren.</p></div>`;
    else body = `<div class="verdict"><p class="verdict__title">${s.info.needsPassword ? 'Öffnen-Passwort' : 'Bearbeitungssperre'}</p>
        <p>${s.info.needsPassword ? 'Die Datei lässt sich nur mit Passwort öffnen. Nach dem Entsperren ist sie ohne Passwort lesbar.' : 'Die Datei lässt sich öffnen, Drucken, Kopieren oder Ändern sind aber eingeschränkt. Die Sperre wird ohne Passwort entfernt.'}</p></div>
      ${s.info.needsPassword ? `<div class="namefield"><label for="pw">Passwort</label>
        <div class="namefield__row"><input class="field" id="pw" type="password" autocomplete="off" aria-describedby="status"><button class="btn btn--bare" type="button" id="pw-toggle" aria-pressed="false">Zeigen</button></div></div>` : ''}
      <div class="actions"><button class="btn" type="button" id="go">Entsperren</button><p class="status" id="status" role="status" aria-live="polite"></p></div>
      <div id="result"></div>`;
    view.innerHTML = head(t) + fileCard(s.file) + body;
    $('[data-act="reset"]').addEventListener('click', () => { Object.assign(s, { file: null, bytes: null, info: null, error: null }); renderUnlock(); });
    if (!s.info || !s.info.encrypted) return;

    const pw = $('#pw');
    if (pw) {
      pw.focus();
      pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#go').click(); });
      pw.addEventListener('input', () => pw.removeAttribute('aria-invalid'));
      $('#pw-toggle').addEventListener('click', (e) => {
        const show = pw.type === 'password';
        pw.type = show ? 'text' : 'password';
        e.currentTarget.textContent = show ? 'Verbergen' : 'Zeigen';
        e.currentTarget.setAttribute('aria-pressed', String(show));
      });
    }
    $('#go').addEventListener('click', async (e) => {
      const status = $('#status'), result = $('#result');
      result.innerHTML = '';
      dropUrls();
      if (pw && !pw.value) { pw.setAttribute('aria-invalid', 'true'); showError(status, new Error('Bitte das Passwort eingeben.')); pw.focus(); return; }
      try {
        await busy(e.currentTarget, status, async (progress) => {
          progress('Datei wird entschlüsselt');
          const out = await C.decrypt(s.bytes, pw ? pw.value : '');
          status.textContent = '';
          result.innerHTML = receipt({ rows: [['Schutz', 'entfernt'], ['Größe', fmtSize(out.length)]], href: blobUrl(out, 'application/pdf'), fileName: baseName(s.file.name) + '-entsperrt.pdf' });
        });
      } catch (err) {
        showError(status, err);
        if (pw && err instanceof C.WrongPassword) { pw.setAttribute('aria-invalid', 'true'); pw.select(); }
      }
    });
  }

  // Dateien, die außerhalb einer Ablagefläche fallen gelassen werden, nicht im Browser öffnen
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());
  window.addEventListener('hashchange', onRoute);

  // Schnittstelle für weitere Module (text-tools.js, info.js)
  window.Arbeitsplatz = {
    register(catId, item) { catById(catId).items.push(item); },
    ordered: (id) => ordered(catById(id)),
    route, head, dropzone, bindDrop, fileCard, busy, showError, receipt, toast, blobUrl, dropUrls, errorText, esc, fmtSize, baseName, $, $$, view,
    isCurrent: (id) => route().tool?.id === id,
  };
  // Erst rendern, wenn alle Module geladen sind
  document.addEventListener('DOMContentLoaded', () => { bindSearch(); onRoute(); });
})();

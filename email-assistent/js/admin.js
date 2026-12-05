/* Administration: Login (SHA-256), Templates, PDFs, CRM-Links, Admin-E-Mail, Einstellungen, Export/Import */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon, ST = EA.storage;
  const DEFAULT_HASH = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';
  const SESSION_KEY = 'ea.admin.session';

  let root = null;
  let section = 'templates';
  let selId = null;
  let draft = null;
  let dirty = false;
  let tab = 'allgemein';

  const PH_MAIL = EA.ph.CATALOG.map((c) => c.key);
  const PH_SHORT = ['Kundennummer', 'Produkt', 'Datum', 'Gespraechspartner', 'Gespraechspartnertyp', 'Email', 'Vorlage', 'VorgangsID'];
  const PH_CRM = PH_SHORT.concat(['Empfaenger', 'Modus', 'Anhang', 'Zeitstempel']);

  function isLoggedIn() {
    if (S.admin.loggedIn) return true;
    try { if (sessionStorage.getItem(SESSION_KEY) === S.data.settings.adminPasswordHash) S.admin.loggedIn = true; } catch (e) { /* ohne sessionStorage */ }
    return S.admin.loggedIn;
  }

  function render(el) {
    root = el;
    if (!isLoggedIn()) return renderLogin(el);
    const sections = [
      ['templates', 'Templates & PDFs'], ['crm', 'CRM-Links & Mustertext'], ['adminmail', 'Administrations-E-Mail'], ['settings', 'Einstellungen'], ['data', 'Daten & Export'],
    ];
    el.innerHTML = `
      <div class="page page-wide">
        <header class="page-head">
          <div><h1>Administration</h1><p class="lead">${ST.mode === 'sharepoint' ? `Änderungen gelten sofort für alle Mitarbeitenden (SharePoint-Liste „${U.escapeHtml(ST.CFG.templatesList)}“).` : 'Lokaler Testmodus – Änderungen gelten nur in diesem Browser. Für den zentralen Betrieb siehe sharepoint-setup.md.'}</p></div>
          <button type="button" class="btn" id="ad-logout">${icon('lock')}Abmelden</button>
        </header>
        ${S.data.settings.adminPasswordHash === DEFAULT_HASH ? `<div class="alert alert-warn">${icon('alert')}Das Startpasswort ist noch aktiv. Bitte unter <button type="button" class="link-btn" data-sec="settings">Einstellungen</button> ändern.</div>` : ''}
        ${ST.needsSetup ? `<div class="alert alert-info">${icon('info')}Die SharePoint-Liste ist noch leer. <button type="button" class="link-btn" id="ad-seed">Beispieldaten übernehmen</button> oder unter „Daten &amp; Export“ eine Exportdatei importieren.</div>` : ''}
        <div class="admin">
          <nav class="admin-nav" aria-label="Administrationsbereiche">
            ${sections.map(([k, l]) => `<button type="button" data-sec="${k}" aria-current="${section === k ? 'page' : 'false'}">${l}</button>`).join('')}
          </nav>
          <div class="admin-body" id="ad-body"></div>
        </div>
      </div>`;
    el.querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      section = b.dataset.sec; render(el);
    }));
    el.querySelector('#ad-logout').addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      S.admin.loggedIn = false; try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* egal */ }
      render(el);
    });
    const seedBtn = el.querySelector('#ad-seed');
    if (seedBtn) seedBtn.addEventListener('click', importSeed);
    const body = el.querySelector('#ad-body');
    ({ templates: renderTemplates, crm: renderCrm, adminmail: renderAdminMail, settings: renderSettings, data: renderData })[section](body);
  }

  async function leaveOk() {
    if (!dirty) return true;
    const ok = await ui.confirmBox('Ungespeicherte Änderungen', 'Das Template hat ungespeicherte Änderungen. Verwerfen?', 'Verwerfen', true);
    if (ok) { dirty = false; draft = null; }
    return ok;
  }

  /* ---------- Login ---------- */
  function renderLogin(el) {
    el.innerHTML = `
      <div class="login">
        <form class="card login-card" id="ad-login" autocomplete="off">
          <div class="login-icon">${icon('lock')}</div>
          <h1>Administration</h1>
          <p class="muted">Vorlagen, PDFs und CRM-Links werden zentral gepflegt. Bitte mit dem Administrationspasswort anmelden.</p>
          <div class="field"><label for="ad-pw">Passwort</label><input class="input" type="password" id="ad-pw" autocomplete="current-password" required><span class="err" id="ad-pw-err" role="alert"></span></div>
          <button class="btn btn-primary btn-lg" type="submit">Anmelden</button>
        </form>
      </div>`;
    const pw = el.querySelector('#ad-pw');
    el.querySelector('#ad-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const hash = await U.sha256(pw.value);
      if (hash === S.data.settings.adminPasswordHash) {
        S.admin.loggedIn = true;
        try { sessionStorage.setItem(SESSION_KEY, hash); } catch (err) { /* egal */ }
        render(el);
      } else {
        el.querySelector('#ad-pw-err').textContent = 'Passwort falsch.';
        pw.setAttribute('aria-invalid', 'true'); pw.select();
      }
    });
    setTimeout(() => pw.focus(), 30);
  }

  /* ---------- Templates ---------- */
  function renderTemplates(body) {
    const list = S.data.templates;
    if (!selId && list.length) selId = list[0].id;
    if (!draft || draft.id !== selId) { const t = list.find((x) => x.id === selId); draft = t ? U.clone(t) : null; dirty = false; }
    body.innerHTML = `
      <div class="tpl-admin">
        <aside class="tpl-list card card-flush">
          <div class="tpl-list-head"><strong>${list.length} Templates</strong><button type="button" class="btn btn-sm btn-primary" id="ad-new">${icon('plus')}Neu</button></div>
          ${['standard', 'ansprechpartner'].map((cat) => {
            const items = list.filter((t) => t.category === cat);
            return `<h3 class="tpl-list-group">${cat === 'standard' ? 'Standard' : 'Ansprechpartner'}</h3>
              <ul>${items.map((t) => `<li><button type="button" data-id="${U.escapeHtml(t.id)}" aria-current="${t.id === selId}" class="${t.active ? '' : 'is-inactive'}">
                <span class="tl-name">${U.escapeHtml(t.name)}</span>
                <span class="tl-meta">${t.partnerType ? `<span class="badge badge-type badge-xs" data-t="${U.escapeHtml(t.partnerType)}">${U.escapeHtml(t.partnerType)}</span>` : ''}${t.pdf && t.pdf.source !== 'none' ? `<span class="badge badge-pdf badge-xs">${icon('file')}PDF</span>` : ''}${t.active ? '' : '<span class="badge badge-xs">inaktiv</span>'}</span>
              </button></li>`).join('') || '<li class="muted small pad-x">keine</li>'}</ul>`;
          }).join('')}
        </aside>
        <section class="tpl-editor card card-flush" id="ad-editor"></section>
      </div>`;
    body.querySelectorAll('.tpl-list [data-id]').forEach((b) => b.addEventListener('click', async () => {
      if (b.dataset.id === selId || !(await leaveOk())) return;
      selId = b.dataset.id; draft = null; renderTemplates(body);
    }));
    body.querySelector('#ad-new').addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      draft = ST.normalizeTemplate({ id: '', name: 'Neues Template', sortOrder: (list.length + 1) * 10, checklist: [{ id: 'c1', text: '' }], mail: { to: '{{Email}}', cc: '', subject: '', bodyHtml: '<p>{{Briefanrede}},</p><p></p>' } });
      draft._new = true; selId = null; dirty = true; tab = 'allgemein';
      renderEditor(body.querySelector('#ad-editor'));
    });
    renderEditor(body.querySelector('#ad-editor'));
  }

  function markDirty() {
    dirty = true;
    const b = root.querySelector('#ad-save');
    if (b) b.disabled = false;
    const s = root.querySelector('#ad-dirty');
    if (s) s.hidden = false;
  }

  function renderEditor(host) {
    if (!draft) { host.innerHTML = `<div class="empty">${icon('file')}<p>Kein Template ausgewählt.</p></div>`; return; }
    const tabs = [['allgemein', 'Allgemein'], ['hinweise', 'Hinweise & Prozess'], ['checkliste', `Checkliste (${draft.checklist.length})`], ['mail', 'E-Mail'], ['bausteine', 'Textbausteine'], ['pdf', 'PDF']];
    host.innerHTML = `
      <header class="ed-head">
        <div><h2>${U.escapeHtml(draft.name || 'Ohne Namen')}</h2><span class="muted small">${draft._new ? 'Neu – noch nicht gespeichert' : 'Schlüssel: ' + U.escapeHtml(draft.id)}</span> <span class="tag tag-warn" id="ad-dirty" ${dirty ? '' : 'hidden'}>ungespeichert</span></div>
        <div class="row-gap">
          ${draft._new ? '' : `<button type="button" class="btn btn-ghost" id="ad-dup">${icon('copy')}Duplizieren</button><button type="button" class="btn btn-ghost btn-danger" id="ad-del">${icon('trash')}Löschen</button>`}
          <button type="button" class="btn btn-primary" id="ad-save" ${dirty ? '' : 'disabled'}>${icon('save')}Speichern</button>
        </div>
      </header>
      <nav class="subtabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${tab === k}" ${k === 'bausteine' && draft.category !== 'ansprechpartner' ? 'class="is-muted"' : ''}>${l}</button>`).join('')}</nav>
      <div class="ed-body" id="ad-tab"></div>`;
    host.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      tab = b.dataset.tab;
      host.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      renderTab(host.querySelector('#ad-tab'));
    }));
    host.querySelector('#ad-save').addEventListener('click', () => saveDraft());
    const dup = host.querySelector('#ad-dup');
    if (dup) dup.addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      const c = U.clone(draft);
      c.id = ''; c.name = draft.name + ' (Kopie)'; c._new = true;
      if (c.pdf && c.pdf.source === 'upload') {
        try { const b = await ST.getPdfBytes(draft); c._pendingPdf = { name: draft.pdf.fileName, bytes: b }; } catch (e) { /* ohne PDF */ }
        c.pdf = { source: 'none' };
      }
      draft = c; selId = null; dirty = true; renderEditor(host);
    });
    const del = host.querySelector('#ad-del');
    if (del) del.addEventListener('click', async () => {
      if (!(await ui.confirmBox('Template löschen', `„${draft.name}“ wirklich löschen? Das hinterlegte PDF wird ebenfalls entfernt.`, 'Löschen', true))) return;
      try {
        await ST.deleteTemplate(draft.id);
        if (S.v.templateId === draft.id) S.v.templateId = null;
        draft = null; selId = null; dirty = false;
        await EA.app.reloadData();
        U.toast('Template gelöscht.', 'ok');
        render(root);
      } catch (e) { U.toast('Löschen fehlgeschlagen: ' + e.message, 'error'); }
    });
    renderTab(host.querySelector('#ad-tab'));
  }

  async function saveDraft() {
    if (!draft.name.trim()) { U.toast('Bitte einen Namen vergeben.', 'error'); tab = 'allgemein'; return false; }
    if (draft.category === 'ansprechpartner' && !draft.partnerType) { U.toast('Bitte den Ansprechpartnertyp wählen.', 'error'); return false; }
    if (draft._new) {
      let key = (draft.id || '').trim() || 'tpl_' + draft.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30);
      while (S.data.templates.some((t) => t.id === key)) key += '_2';
      draft.id = key;
    }
    draft.checklist = draft.checklist.filter((c) => c.text.trim());
    draft.contractNotes = draft.contractNotes.map((s) => s.trim()).filter(Boolean);
    const btn = root.querySelector('#ad-save');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Speichert …'; }
    try {
      const pending = draft._pendingPdf;
      const clean = U.clone(draft); delete clean._new; delete clean._pendingPdf;
      let saved = await ST.saveTemplate(clean);
      if (pending && pending.bytes) saved = await ST.setPdfUpload(saved, pending);
      selId = saved.id; dirty = false; draft = null;
      await EA.app.reloadData();
      U.toast('Template gespeichert.', 'ok');
      render(root);
      return true;
    } catch (e) {
      U.toast('Speichern fehlgeschlagen: ' + e.message, 'error');
      if (btn) { btn.disabled = false; btn.innerHTML = icon('save') + 'Speichern'; }
      return false;
    }
  }

  function bind(host, sel, prop, transform) {
    const el = host.querySelector(sel);
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      const val = el.type === 'checkbox' ? el.checked : el.value;
      const path = prop.split('.');
      let o = draft;
      while (path.length > 1) o = o[path.shift()];
      o[path[0]] = transform ? transform(val) : val;
      markDirty();
    });
    return el;
  }

  function renderTab(h) {
    const types = S.data.settings.partnerTypes;
    if (tab === 'allgemein') {
      h.innerHTML = `
        <div class="form-grid">
          <div class="field"><label for="t-name">Name</label><input class="input" id="t-name" value="${U.escapeHtml(draft.name)}"></div>
          <div class="field"><label for="t-id">Schlüssel (TemplateKey)</label><input class="input mono" id="t-id" value="${U.escapeHtml(draft.id)}" ${draft._new ? 'placeholder="wird aus dem Namen erzeugt"' : 'readonly'}><span class="hint">Eindeutig, nach dem Speichern nicht mehr änderbar.</span></div>
          <div class="field"><label for="t-cat">Art</label><select class="select" id="t-cat"><option value="standard" ${draft.category === 'standard' ? 'selected' : ''}>Standard-Template</option><option value="ansprechpartner" ${draft.category === 'ansprechpartner' ? 'selected' : ''}>Ansprechpartner-Template</option></select></div>
          <div class="field" ${draft.category === 'ansprechpartner' ? '' : 'hidden'} id="t-type-f"><label for="t-type">Ansprechpartnertyp</label><select class="select" id="t-type"><option value="">Bitte wählen …</option>${types.map((p) => `<option ${draft.partnerType === p ? 'selected' : ''}>${U.escapeHtml(p)}</option>`).join('')}</select></div>
          <div class="field"><label for="t-sort">Reihenfolge</label><input class="input" type="number" id="t-sort" value="${Number(draft.sortOrder) || 0}" step="10"></div>
          <div class="field"><label for="t-eu">EU-Ansprechpartner (Typ „EU“)</label><select class="select" id="t-eu">
            <option value="cc" ${draft.euPairsAs === 'cc' ? 'selected' : ''}>in CC setzen</option>
            <option value="to" ${draft.euPairsAs === 'to' ? 'selected' : ''}>zusätzlich ins An-Feld</option>
            <option value="none" ${draft.euPairsAs === 'none' ? 'selected' : ''}>nur über Platzhalter {{Name_2}} …</option></select></div>
          <div class="field field-span"><label class="check"><input type="checkbox" id="t-active" ${draft.active ? 'checked' : ''}> Aktiv – in der Vorlagenauswahl sichtbar</label></div>
        </div>`;
      bind(h, '#t-name', 'name');
      if (draft._new) bind(h, '#t-id', 'id', (v) => v.trim().replace(/[^A-Za-z0-9_-]/g, '_'));
      bind(h, '#t-cat', 'category').addEventListener('change', () => {
        h.querySelector('#t-type-f').hidden = draft.category !== 'ansprechpartner';
        if (draft.category === 'standard') draft.partnerType = null;
        root.querySelector('[data-tab="bausteine"]').classList.toggle('is-muted', draft.category !== 'ansprechpartner');
      });
      bind(h, '#t-type', 'partnerType', (v) => v || null);
      bind(h, '#t-sort', 'sortOrder', (v) => Number(v) || 0);
      bind(h, '#t-eu', 'euPairsAs');
      bind(h, '#t-active', 'active');
    } else if (tab === 'hinweise') {
      h.innerHTML = `
        <div class="field"><label for="t-notes">Hinweise zum Vertrag</label><textarea class="textarea" id="t-notes" rows="6">${U.escapeHtml(draft.contractNotes.join('\n'))}</textarea><span class="hint">Ein Hinweis pro Zeile. Erscheint als gelbe Hinweisbox in Schritt 1.</span></div>
        <div class="field"><label for="t-proc">Kurzbeschreibung des Prozesses</label><textarea class="textarea" id="t-proc" rows="6">${U.escapeHtml(draft.processDescription)}</textarea><span class="hint">Ein Prozessschritt pro Zeile – wird nummeriert angezeigt.</span></div>`;
      bind(h, '#t-notes', 'contractNotes', (v) => v.split('\n'));
      bind(h, '#t-proc', 'processDescription');
    } else if (tab === 'checkliste') {
      const draw = () => {
        h.innerHTML = `
          <p class="muted">Alle Punkte sind Pflicht: Erst wenn jeder abgehakt ist, wird die Datenerfassung freigeschaltet.</p>
          <ol class="edit-list">${draft.checklist.map((c, i) => `
            <li><span class="num">${i + 1}</span><input class="input" data-i="${i}" value="${U.escapeHtml(c.text)}" placeholder="Prüfpunkt">
              <button type="button" class="btn btn-ghost btn-icon" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="nach oben">${icon('up')}</button>
              <button type="button" class="btn btn-ghost btn-icon" data-down="${i}" ${i === draft.checklist.length - 1 ? 'disabled' : ''} aria-label="nach unten">${icon('down')}</button>
              <button type="button" class="btn btn-ghost btn-icon btn-danger" data-rm="${i}" aria-label="entfernen">${icon('trash')}</button></li>`).join('')}</ol>
          <button type="button" class="btn btn-sm" id="cl-add">${icon('plus')}Prüfpunkt hinzufügen</button>`;
        h.querySelectorAll('input[data-i]').forEach((inp) => inp.addEventListener('input', () => { draft.checklist[Number(inp.dataset.i)].text = inp.value; markDirty(); }));
        const move = (i, d) => { const a = draft.checklist; [a[i], a[i + d]] = [a[i + d], a[i]]; markDirty(); draw(); };
        h.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => move(Number(b.dataset.up), -1)));
        h.querySelectorAll('[data-down]').forEach((b) => b.addEventListener('click', () => move(Number(b.dataset.down), 1)));
        h.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { draft.checklist.splice(Number(b.dataset.rm), 1); markDirty(); draw(); }));
        h.querySelector('#cl-add').addEventListener('click', () => {
          draft.checklist.push({ id: 'c' + U.uuid().slice(0, 6), text: '' }); markDirty(); draw();
          const inputs = h.querySelectorAll('input[data-i]'); inputs[inputs.length - 1].focus();
        });
        const tb = root.querySelector('[data-tab="checkliste"]'); if (tb) tb.textContent = `Checkliste (${draft.checklist.length})`;
      };
      draw();
    } else if (tab === 'mail') {
      h.innerHTML = `
        <div class="form-grid">
          <div class="field"><label for="t-to">An</label><input class="input" id="t-to" value="${U.escapeHtml(draft.mail.to)}"><span class="hint">Standard: <code>{{Email}}</code>. Mehrere Adressen mit ; trennen.</span></div>
          <div class="field"><label for="t-cc">CC</label><input class="input" id="t-cc" value="${U.escapeHtml(draft.mail.cc)}" placeholder="optional"></div>
          <div class="field field-span"><label for="t-subj">Betreff</label><input class="input" id="t-subj" value="${U.escapeHtml(draft.mail.subject)}"><div id="t-subj-chips"></div></div>
          <div class="field field-span"><span class="label">E-Mail-Text</span><div id="t-body"></div>
            <span class="hint">${draft.category === 'ansprechpartner' ? '<code>{{Textbaustein}}</code> fügt den Baustein des gewählten Gesprächspartnertyps ein.' : 'Standard-Template: <code>{{Textbaustein}}</code> bleibt leer.'}</span></div>
        </div>`;
      bind(h, '#t-to', 'mail.to'); bind(h, '#t-cc', 'mail.cc');
      const subj = bind(h, '#t-subj', 'mail.subject');
      h.querySelector('#t-subj-chips').appendChild(EA.editor.chipBar(PH_SHORT, subj));
      EA.editor.create(h.querySelector('#t-body'), { html: draft.mail.bodyHtml, minHeight: 280, label: 'E-Mail-Text', placeholders: PH_MAIL, onChange: (x) => { draft.mail.bodyHtml = x; markDirty(); } });
    } else if (tab === 'bausteine') {
      if (draft.category !== 'ansprechpartner') {
        h.innerHTML = `<div class="alert alert-info">${icon('info')}Textbausteine gelten nur für Ansprechpartner-Templates. Bei Standard-Templates hat der Gesprächspartnertyp keinen Einfluss auf den Text.</div>`;
        return;
      }
      h.innerHTML = `<p class="muted">Je Gesprächspartnertyp ein Baustein. Er ersetzt <code>{{Textbaustein}}</code> im E-Mail-Text und darf selbst Platzhalter enthalten (z. B. <code>{{EU_Liste}}</code>).</p>
        ${types.map((p, i) => `<div class="field block-field"><span class="label"><span class="badge badge-type" data-t="${U.escapeHtml(p)}">${U.escapeHtml(p)}</span> Textbaustein</span><div id="tb-${i}"></div></div>`).join('')}`;
      draft.textBlocks = draft.textBlocks || {};
      types.forEach((p, i) => EA.editor.create(h.querySelector('#tb-' + i), { html: draft.textBlocks[p] || '', minHeight: 90, label: 'Textbaustein ' + p, placeholders: PH_MAIL.filter((k) => k !== 'Textbaustein'), onChange: (x) => { draft.textBlocks[p] = x; markDirty(); } }));
    } else if (tab === 'pdf') renderPdfTab(h);
  }

  /* ---------- PDF je Template ---------- */
  function renderPdfTab(h) {
    const p = draft.pdf || { source: 'none' };
    h.innerHTML = `
      <p class="muted">Das PDF wird beim Erstellen der E-Mail automatisch geladen und an die .eml angehängt. ${ST.mode === 'sharepoint' ? 'Hochgeladene Dateien werden als Anhang des Listenelements gespeichert.' : 'Lokal wird das PDF als Base64 im Browser gespeichert (empfohlen: unter 2 MB).'}</p>
      <div class="pdf-current">
        ${p.source === 'none' ? `<div class="empty empty-sm">${icon('file')}<p>Kein PDF hinterlegt.</p></div>` : `
          <div class="att att-lg"><span class="att-icon">PDF</span><span class="att-meta"><span class="att-name">${U.escapeHtml(p.fileName || '')}</span>
            <span class="att-size">${p.source === 'url' ? 'SharePoint-Dokument: ' + U.escapeHtml(p.url) : 'Hochgeladen' + (p.size ? ' · ' + U.formatBytes(p.size) : '') + (p.uploadedAt ? ' · ' + U.stamp(new Date(p.uploadedAt)) : '')}</span></span>
            <button type="button" class="btn btn-sm" id="pdf-view">${icon('eye')}Vorschau</button>
            <button type="button" class="btn btn-sm btn-danger" id="pdf-rm">${icon('trash')}Entfernen</button></div>`}
      </div>
      <h3 class="sub-h">PDF hochladen ${p.source !== 'none' ? '(ersetzt das aktuelle)' : ''}</h3>
      <label class="dropzone" id="pdf-drop" tabindex="0"><input type="file" accept="application/pdf,.pdf" id="pdf-file" hidden>${icon('upload')}<span><strong>PDF wählen</strong> oder hierher ziehen · max. 10 MB</span></label>
      <h3 class="sub-h">… oder SharePoint-Dokument verknüpfen</h3>
      <div class="url-row">
        <input class="input" id="pdf-url" placeholder="https://firma.sharepoint.com/sites/vertrieb/Freigegebene Dokumente/AGB.pdf" value="${p.source === 'url' ? U.escapeHtml(p.url) : ''}">
        <button type="button" class="btn" id="pdf-test">Testen</button>
        <button type="button" class="btn btn-primary" id="pdf-url-save">Verknüpfen</button>
      </div>
      <span class="hint">Direkter Pfad zur Datei (kein „Link kopieren“-Freigabelink). Die Datei wird bei jeder E-Mail aktuell aus der Bibliothek geladen.</span>
      <div id="pdf-msg"></div>`;

    const msg = (html, kind) => { h.querySelector('#pdf-msg').innerHTML = `<div class="alert alert-${kind || 'info'}">${html}</div>`; };
    const ensureSaved = async () => {
      if (!dirty && !draft._new) return true;
      const ok = await ui.confirmBox('Template zuerst speichern', 'Für die PDF-Verwaltung muss das Template gespeichert sein. Jetzt speichern?', 'Speichern');
      if (!ok) return false;
      const keepTab = tab;
      const res = await saveDraft();
      tab = keepTab;
      return res;
    };
    const current = () => S.data.templates.find((t) => t.id === (draft ? draft.id : selId));

    const upload = async (file) => {
      if (!file) return;
      if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { U.toast('Bitte eine PDF-Datei wählen.', 'error'); return; }
      if (file.size > 10 * 1024 * 1024) { U.toast('Das PDF ist größer als 10 MB.', 'error'); return; }
      if (!(await ensureSaved())) return;
      const bytes = new Uint8Array(await U.readFileAsArrayBuffer(file));
      const head = String.fromCharCode.apply(null, bytes.subarray(0, 5));
      if (head !== '%PDF-') { U.toast('Die Datei ist kein gültiges PDF.', 'error'); return; }
      try {
        const saved = await ST.setPdfUpload(current(), { name: file.name, bytes });
        selId = saved.id; draft = null;
        await EA.app.reloadData();
        U.toast('PDF gespeichert.', 'ok');
        tab = 'pdf'; render(root);
      } catch (e) { U.toast('PDF-Upload fehlgeschlagen: ' + e.message, 'error'); }
    };
    const fi = h.querySelector('#pdf-file');
    const drop = h.querySelector('#pdf-drop');
    fi.addEventListener('change', () => upload(fi.files[0]));
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } });
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => upload(e.dataTransfer.files[0]));

    const view = h.querySelector('#pdf-view');
    if (view) view.addEventListener('click', async () => {
      try {
        const bytes = await ST.getPdfBytes(current() || draft);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        await ui.modal({ title: p.fileName || 'PDF', wide: true, html: `<iframe class="pdf-frame" src="${url}" title="PDF-Vorschau"></iframe>`, buttons: [{ label: 'Schließen', value: true, primary: true }] });
        URL.revokeObjectURL(url);
      } catch (e) { msg(`${icon('alert')}PDF konnte nicht geladen werden: ${U.escapeHtml(e.message)}`, 'error'); }
    });
    const rm = h.querySelector('#pdf-rm');
    if (rm) rm.addEventListener('click', async () => {
      if (!(await ui.confirmBox('PDF entfernen', `„${p.fileName}“ von diesem Template entfernen?`, 'Entfernen', true))) return;
      if (!(await ensureSaved())) return;
      try {
        await ST.removePdf(current());
        draft = null; await EA.app.reloadData(); U.toast('PDF entfernt.', 'ok'); tab = 'pdf'; render(root);
      } catch (e) { U.toast('Entfernen fehlgeschlagen: ' + e.message, 'error'); }
    });
    h.querySelector('#pdf-test').addEventListener('click', async () => {
      const url = h.querySelector('#pdf-url').value.trim();
      if (!url) return;
      msg('<span class="spinner"></span>Lade Datei …');
      try {
        const b = await EA.sp.getFileBytes(url);
        const ok = String.fromCharCode.apply(null, b.subarray(0, 5)) === '%PDF-';
        msg(ok ? `${icon('check')}Datei erreichbar: ${U.formatBytes(b.length)}` : `${icon('alert')}Datei geladen (${U.formatBytes(b.length)}), aber sie sieht nicht wie ein PDF aus.`, ok ? 'ok' : 'warn');
      } catch (e) { msg(`${icon('alert')}Nicht erreichbar: ${U.escapeHtml(e.message)}${ST.mode === 'local' ? ' – im lokalen Modus blockiert der Browser meist den Zugriff auf SharePoint (CORS). Auf SharePoint funktioniert der Abruf.' : ''}`, 'error'); }
    });
    h.querySelector('#pdf-url-save').addEventListener('click', async () => {
      const url = h.querySelector('#pdf-url').value.trim();
      if (!/^(https?:\/\/|\/)/i.test(url)) { msg(`${icon('alert')}Bitte eine vollständige URL (https://…) oder einen serverrelativen Pfad (/sites/…) angeben.`, 'error'); return; }
      if (!(await ensureSaved())) return;
      try {
        await ST.setPdfUrl(current(), url);
        draft = null; await EA.app.reloadData(); U.toast('SharePoint-Dokument verknüpft.', 'ok'); tab = 'pdf'; render(root);
      } catch (e) { U.toast('Speichern fehlgeschlagen: ' + e.message, 'error'); }
    });
  }

  /* ---------- CRM ---------- */
  function renderCrm(body) {
    const s = U.clone(S.data.settings);
    const draw = () => {
      body.innerHTML = `
        <section class="card">
          <h2 class="card-title">CRM-Links</h2>
          <p class="muted">Erscheinen in Schritt 5 als Kacheln. Platzhalter in der URL werden URL-kodiert ersetzt, z. B. <code>https://crm.firma.de/kunde?id={{Kundennummer}}</code>.</p>
          <div class="crm-edit">${s.crmLinks.map((l, i) => `
            <div class="crm-edit-row">
              <span class="num">${i + 1}</span>
              <input class="input" data-i="${i}" data-k="label" value="${U.escapeHtml(l.label)}" placeholder="Bezeichnung" aria-label="Bezeichnung Link ${i + 1}">
              <input class="input mono" data-i="${i}" data-k="url" value="${U.escapeHtml(l.url)}" placeholder="https://…" aria-label="URL Link ${i + 1}">
              <button type="button" class="btn btn-ghost btn-icon btn-danger" data-rm="${i}" ${s.crmLinks.length <= 3 ? 'disabled' : ''} aria-label="Link ${i + 1} entfernen">${icon('trash')}</button>
            </div>`).join('')}</div>
          <div id="crm-chips"></div>
          <button type="button" class="btn btn-sm" id="crm-add">${icon('plus')}Link hinzufügen</button>
        </section>
        <section class="card">
          <h2 class="card-title">CRM-Mustertext</h2>
          <p class="muted">Vorlage für die Zusammenfassung in Schritt 5. Zusätzlich verfügbar: <code>{{Empfaenger}}</code>, <code>{{Modus}}</code>, <code>{{Anhang}}</code>.</p>
          <textarea class="textarea mono" id="crm-text" rows="12">${U.escapeHtml(s.crmSummaryTemplate)}</textarea>
          <div id="crm-text-chips"></div>
        </section>
        <div class="btn-row"><button type="button" class="btn btn-primary btn-lg" id="crm-save">${icon('save')}Speichern</button></div>`;
      let lastUrl = null;
      body.querySelectorAll('[data-k]').forEach((inp) => {
        inp.addEventListener('input', () => { s.crmLinks[Number(inp.dataset.i)][inp.dataset.k] = inp.value; });
        if (inp.dataset.k === 'url') inp.addEventListener('focus', () => { lastUrl = inp; });
      });
      body.querySelector('#crm-chips').appendChild(EA.editor.chipBar(['Kundennummer', 'Produkt', 'Datum', 'Gespraechspartnertyp', 'Email', 'Vorlage', 'VorgangsID'], () => lastUrl || body.querySelector('[data-k="url"]')));
      const ta = body.querySelector('#crm-text');
      ta.addEventListener('input', () => { s.crmSummaryTemplate = ta.value; });
      body.querySelector('#crm-text-chips').appendChild(EA.editor.chipBar(PH_CRM, ta));
      body.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { s.crmLinks.splice(Number(b.dataset.rm), 1); draw(); }));
      body.querySelector('#crm-add').addEventListener('click', () => { s.crmLinks.push({ label: '', url: '' }); draw(); });
      body.querySelector('#crm-save').addEventListener('click', async () => {
        const bad = s.crmLinks.filter((l) => l.url && !/^https?:\/\//i.test(l.url));
        if (bad.length) { U.toast('CRM-URLs müssen mit https:// oder http:// beginnen.', 'error'); return; }
        await saveSettings(s);
      });
    };
    draw();
  }

  async function saveSettings(s) {
    try {
      await ST.saveSettings(s);
      await EA.app.reloadData();
      U.toast('Gespeichert.', 'ok');
      render(root);
    } catch (e) { U.toast('Speichern fehlgeschlagen: ' + e.message, 'error'); }
  }

  /* ---------- Administrations-E-Mail ---------- */
  function renderAdminMail(body) {
    const s = U.clone(S.data.settings);
    body.innerHTML = `
      <section class="card">
        <h2 class="card-title">Administrations-E-Mail</h2>
        <p class="muted">Wird in Schritt 4 optional erzeugt. Unter dem Einleitungstext folgt automatisch eine Tabelle mit allen Vorgangsdaten.</p>
        <div class="form-grid">
          <div class="field"><label for="am-to">An</label><input class="input" id="am-to" value="${U.escapeHtml(s.adminMail.to)}" placeholder="vertragsadmin@firma.de"></div>
          <div class="field"><label for="am-cc">CC</label><input class="input" id="am-cc" value="${U.escapeHtml(s.adminMail.cc || '')}" placeholder="optional"></div>
          <div class="field field-span"><label for="am-subj">Betreff</label><input class="input" id="am-subj" value="${U.escapeHtml(s.adminMail.subject)}"><div id="am-chips"></div></div>
          <div class="field field-span"><span class="label">Einleitungstext</span><div id="am-intro"></div></div>
        </div>
      </section>
      <div class="btn-row"><button type="button" class="btn btn-primary btn-lg" id="am-save">${icon('save')}Speichern</button></div>`;
    ['to', 'cc', 'subject'].forEach((k) => {
      const inp = body.querySelector('#am-' + (k === 'subject' ? 'subj' : k));
      inp.addEventListener('input', () => { s.adminMail[k] = inp.value; });
    });
    body.querySelector('#am-chips').appendChild(EA.editor.chipBar(PH_SHORT, body.querySelector('#am-subj')));
    EA.editor.create(body.querySelector('#am-intro'), { html: s.adminMail.intro, minHeight: 140, placeholders: PH_SHORT, onChange: (x) => { s.adminMail.intro = x; } });
    body.querySelector('#am-save').addEventListener('click', () => {
      const bad = EA.eml.parseAddressList(s.adminMail.to + ';' + (s.adminMail.cc || '')).filter((a) => !U.isEmail(a.email) && !/\{\{/.test(a.email));
      if (bad.length) { U.toast('Ungültige Adresse: ' + bad.map((a) => a.email).join(', '), 'error'); return; }
      saveSettings(s);
    });
  }

  /* ---------- Einstellungen ---------- */
  function renderSettings(body) {
    const s = U.clone(S.data.settings);
    const cfg = ST.CFG;
    body.innerHTML = `
      <section class="card">
        <h2 class="card-title">Gesprächspartnertypen</h2>
        <p class="muted">Ein Typ pro Zeile. „EU“ schaltet in Schritt 3 die zusätzlichen Paare aus Name und E-Mail frei.</p>
        <textarea class="textarea" id="st-types" rows="5">${U.escapeHtml(s.partnerTypes.join('\n'))}</textarea>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="st-types-save">${icon('save')}Typen speichern</button></div>
      </section>
      <section class="card">
        <h2 class="card-title">Administrationspasswort ändern</h2>
        <div class="form-grid">
          <div class="field"><label for="st-pw1">Neues Passwort</label><input class="input" type="password" id="st-pw1" autocomplete="new-password" minlength="8"><span class="hint">Mindestens 8 Zeichen. Gespeichert wird nur der SHA-256-Hash.</span></div>
          <div class="field"><label for="st-pw2">Wiederholen</label><input class="input" type="password" id="st-pw2" autocomplete="new-password"><span class="err" id="st-pw-err"></span></div>
        </div>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="st-pw-save">${icon('lock')}Passwort ändern</button></div>
      </section>
      <section class="card">
        <h2 class="card-title">Datenquelle</h2>
        <dl class="kv">
          <dt>Modus</dt><dd>${ST.mode === 'sharepoint' ? '<span class="pill pill-ok">SharePoint</span>' : '<span class="pill">Lokal</span>'} ${U.escapeHtml(ST.message)}</dd>
          <dt>Site</dt><dd><code>${U.escapeHtml(EA.sp.getSite() || '–')}</code></dd>
          <dt>Template-Liste</dt><dd><code>${U.escapeHtml(cfg.templatesList)}</code></dd>
          <dt>Archiv-Liste</dt><dd><code>${U.escapeHtml(cfg.archiveList)}</code></dd>
        </dl>
        <p class="hint">Site-URL und Listennamen stehen im Block <code>window.EA_CONFIG</code> am Anfang der HTML-/ASPX-Datei.</p>
      </section>`;
    body.querySelector('#st-types-save').addEventListener('click', () => {
      const types = Array.from(new Set(body.querySelector('#st-types').value.split('\n').map((x) => x.trim()).filter(Boolean)));
      if (!types.length) { U.toast('Mindestens ein Typ ist nötig.', 'error'); return; }
      s.partnerTypes = types;
      saveSettings(s);
    });
    body.querySelector('#st-pw-save').addEventListener('click', async () => {
      const a = body.querySelector('#st-pw1').value, b = body.querySelector('#st-pw2').value;
      const err = body.querySelector('#st-pw-err');
      if (a.length < 8) { err.textContent = 'Mindestens 8 Zeichen.'; return; }
      if (a !== b) { err.textContent = 'Die Passwörter stimmen nicht überein.'; return; }
      s.adminPasswordHash = await U.sha256(a);
      try { sessionStorage.setItem(SESSION_KEY, s.adminPasswordHash); } catch (e) { /* egal */ }
      saveSettings(s);
    });
  }

  /* ---------- Daten ---------- */
  function renderData(body) {
    body.innerHTML = `
      <section class="card">
        <h2 class="card-title">Export</h2>
        <p class="muted">Sichert alle Templates (inkl. hochgeladener PDFs als Base64), CRM-Links und Einstellungen in einer JSON-Datei – zum Sichern oder zum Übertragen von der lokalen Testversion nach SharePoint.</p>
        <button type="button" class="btn btn-primary" id="dt-export">${icon('download')}Export herunterladen</button>
      </section>
      <section class="card">
        <h2 class="card-title">Import</h2>
        <p class="muted">Templates mit gleichem Schlüssel werden überschrieben, neue hinzugefügt.</p>
        <label class="check"><input type="checkbox" id="dt-replace"> Templates, die nicht in der Datei stehen, löschen</label>
        <label class="dropzone dropzone-sm" tabindex="0"><input type="file" accept=".json,application/json" id="dt-file" hidden>${icon('upload')}<span><strong>JSON-Datei wählen</strong></span></label>
      </section>
      <section class="card">
        <h2 class="card-title">Beispieldaten</h2>
        <p class="muted">Legt die 6 mitgelieferten Beispiel-Templates mit Muster-PDFs, 3 CRM-Links und die Administrations-E-Mail an (vorhandene Templates mit gleichem Schlüssel werden überschrieben). Das Passwort bleibt unverändert.</p>
        <button type="button" class="btn" id="dt-seed">${icon('plus')}Beispieldaten übernehmen</button>
        ${ST.mode === 'local' ? `<button type="button" class="btn btn-danger" id="dt-reset">${icon('trash')}Lokale Daten zurücksetzen</button>` : ''}
      </section>`;
    body.querySelector('#dt-export').addEventListener('click', async (e) => {
      const b = e.currentTarget; b.disabled = true;
      try {
        const data = await ST.exportJson(S.data);
        U.download(JSON.stringify(data, null, 2), `email-assistent-export_${U.stampCompact()}.json`, 'application/json');
      } catch (err) { U.toast('Export fehlgeschlagen: ' + err.message, 'error'); }
      b.disabled = false;
    });
    const fi = body.querySelector('#dt-file');
    fi.addEventListener('change', async () => {
      const f = fi.files[0]; if (!f) return;
      try {
        const obj = JSON.parse(new TextDecoder().decode(await U.readFileAsArrayBuffer(f)));
        const replace = body.querySelector('#dt-replace').checked;
        if (!(await ui.confirmBox('Import starten', `${(obj.templates || []).length} Templates importieren${replace ? ' und fehlende löschen' : ''}?`, 'Importieren', replace))) return;
        await ST.importJson(obj, { replace });
        await EA.app.reloadData();
        U.toast('Import abgeschlossen.', 'ok');
        draft = null; selId = null; section = 'templates'; render(root);
      } catch (err) { U.toast('Import fehlgeschlagen: ' + err.message, 'error'); }
      fi.value = '';
    });
    body.querySelector('#dt-seed').addEventListener('click', importSeed);
    const rs = body.querySelector('#dt-reset');
    if (rs) rs.addEventListener('click', async () => {
      if (!(await ui.confirmBox('Zurücksetzen', 'Alle lokalen Templates, Einstellungen und das lokale Archiv löschen und die Beispieldaten neu laden?', 'Zurücksetzen', true))) return;
      ['ea.v1.templates', 'ea.v1.settings', 'ea.v1.archive'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* egal */ } });
      S.admin.loggedIn = false; try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* egal */ }
      location.reload();
    });
  }

  async function importSeed() {
    try {
      const seed = U.clone(EA.seed);
      seed.settings.adminPasswordHash = S.data.settings.adminPasswordHash;
      await ST.importJson(seed, { replace: false });
      await EA.app.reloadData();
      U.toast('Beispieldaten übernommen.', 'ok');
      draft = null; selId = null; section = 'templates'; render(root);
    } catch (e) { U.toast('Übernahme fehlgeschlagen: ' + e.message, 'error'); }
  }

  EA.admin = { render, hasUnsaved: () => dirty };
})(window.EA = window.EA || {});

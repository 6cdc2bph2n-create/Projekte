/* Schritt 4 – E-Mail-Vorschau, Bearbeiten, .eml für Outlook, ZIP im Serienmodus, Administrations-E-Mail */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon, PH = EA.ph;
  const editors = {};          // Mail-ID → { draft, rte }
  let pdfPromise = null;

  /* ---------- Erzeugen ---------- */
  function joinAddr(a, b) { return [a, b].map((s) => String(s || '').trim()).filter(Boolean).join('; '); }
  const pairAddr = (p) => `${p.name} <${p.email}>`;

  function fillTracked(str, ctx, mode, missing) {
    const out = PH.fill(str, ctx, mode);
    (PH.fill.lastMissing || []).forEach((m) => { if (!missing.includes(m)) missing.push(m); });
    return out;
  }

  function buildMail(t, v, row) {
    const ctx = PH.buildContext(v, t, row);
    const missing = [];
    let to = fillTracked(t.mail.to || '{{Email}}', ctx, 'text', missing);
    let cc = fillTracked(t.mail.cc || '', ctx, 'text', missing);
    const eu = S.euPairsFilled();
    if (eu.length && (t.euPairsAs || 'cc') === 'cc') cc = joinAddr(cc, eu.map(pairAddr).join('; '));
    if (eu.length && t.euPairsAs === 'to') to = joinAddr(to, eu.map(pairAddr).join('; '));
    const name = row ? ctx.Gespraechspartner : v.fields.gespraechspartner;
    return {
      id: U.uuid(),
      kind: 'main',
      label: name || ctx.Email,
      email: ctx.Email,
      fileBase: row ? [row.Nachname, row.Vorname].filter(Boolean).join('_') : name,
      to: name && ctx.Email && to.trim() === ctx.Email ? `${name} <${ctx.Email}>` : to,
      cc,
      subject: fillTracked(t.mail.subject || '', ctx, 'text', missing),
      html: U.sanitizeHtml(fillTracked(t.mail.bodyHtml || '', ctx, 'html', missing)),
      attachments: templateAttachment(t),
      missing,
      edited: false,
    };
  }

  function templateAttachment(t) {
    if (!t.pdf || t.pdf.source === 'none') return [];
    return [{ id: U.uuid(), source: 'template', fileName: t.pdf.fileName || 'dokument.pdf', size: t.pdf.size || null, bytes: null, status: 'loading', error: '' }];
  }

  function adminContext() {
    const v = S.v, t = S.template();
    return PH.buildContext(v, t, null);
  }

  function buildAdminMail() {
    const v = S.v, t = S.template(), st = S.data.settings, f = v.fields;
    const ctx = adminContext();
    const missing = [];
    const recips = S.validRecipients();
    const eu = S.euPairsFilled();
    const rowsHtml = (rows) => rows.filter(Boolean).map(([k, val]) => `<tr><th>${U.escapeHtml(k)}</th><td>${val}</td></tr>`).join('');
    const firstMail = v.mails && v.mails.main[0];
    const atts = firstMail ? firstMail.attachments.map((a) => a.fileName) : [];
    const table = `<table>${rowsHtml([
      ['Vorgangs-ID', U.escapeHtml(v.id)],
      ['Vorlage', U.escapeHtml(t.name) + ' (' + (t.category === 'standard' ? 'Standard' : 'Ansprechpartner: ' + U.escapeHtml(t.partnerType || '')) + ')'],
      ['Kundennummer', U.escapeHtml(f.kundennummer)],
      ['Produkt', U.escapeHtml(f.produkt)],
      ['Datum', U.escapeHtml(U.isoToDe(f.datumIso))],
      ['Gesprächspartnertyp', U.escapeHtml(f.typ)],
      v.mode === 'single'
        ? ['Gesprächspartner', `${U.escapeHtml([f.anrede, f.gespraechspartner].filter(Boolean).join(' '))}<br>${U.escapeHtml(f.email)}`]
        : ['Empfänger (Serie)', `${recips.length} Empfänger aus ${U.escapeHtml(v.csv.fileName)}<br>` + recips.map((r) => `${U.escapeHtml(r.name)} &lt;${U.escapeHtml(r.email)}&gt;`).join('<br>')],
      eu.length ? ['Weitere EU-Ansprechpartner', eu.map((p) => `${U.escapeHtml(p.name)} &lt;${U.escapeHtml(p.email)}&gt;`).join('<br>')] : null,
      ['Betreff Kunden-E-Mail', U.escapeHtml(firstMail ? firstMail.subject : '')],
      ['Anhang', atts.length ? U.escapeHtml(atts.join(', ')) : 'ohne'],
      ['Vorabprüfung', t.checklist.length ? `${t.checklist.map((c) => '✓ ' + U.escapeHtml(c.text)).join('<br>')}<br><small>bestätigt am ${U.escapeHtml(U.stamp(new Date(v.checksConfirmedAt || Date.now())))}</small>` : 'keine Prüfpunkte'],
      ['Erstellt', U.escapeHtml(U.stamp())],
    ])}</table>`;
    return {
      id: U.uuid(),
      kind: 'admin',
      label: 'Administration',
      fileBase: 'Administration',
      to: fillTracked(st.adminMail.to || '', ctx, 'text', missing),
      cc: fillTracked(st.adminMail.cc || '', ctx, 'text', missing),
      subject: fillTracked(st.adminMail.subject || 'Vorgang {{Kundennummer}}', ctx, 'text', missing),
      html: U.sanitizeHtml(fillTracked(st.adminMail.intro || '', ctx, 'html', missing) + table + '<p>Diese E-Mail wurde mit dem E-Mail-Assistenten erstellt.</p>'),
      attachments: [],
      missing,
      edited: false,
    };
  }

  function generate() {
    const v = S.v, t = S.template();
    const hadEdits = v.mails && v.mails.main.concat(v.mails.admin || []).some((m) => m.edited);
    const rows = v.mode === 'single' ? [null] : S.validRecipients().map((r) => r.row);
    v.mails = { main: rows.map((row) => buildMail(t, v, row)), admin: null };
    if (v.adminEnabled) v.mails.admin = buildAdminMail();
    v.mailsSig = S.dataSignature();
    v.seriesIdx = 0;
    v.opened = {};
    v.archived = null;
    v.crmText = null;
    Object.keys(editors).forEach((k) => delete editors[k]);
    if (hadEdits) U.toast('Die Eingaben haben sich geändert. Die E-Mails wurden neu erzeugt, frühere Bearbeitungen verworfen.', 'warn');
    loadTemplatePdf();
  }

  function loadTemplatePdf() {
    const t = S.template();
    const v = S.v;
    pdfPromise = (async () => {
      const targets = () => v.mails.main.flatMap((m) => m.attachments.filter((a) => a.source === 'template'));
      if (!targets().length) return;
      try {
        const bytes = await EA.storage.getPdfBytes(t);
        targets().forEach((a) => { a.bytes = bytes; a.size = bytes.length; a.status = 'ok'; });
      } catch (e) {
        targets().forEach((a) => { a.status = 'error'; a.error = e.message || String(e); });
      }
      refreshAttachments();
    })();
    return pdfPromise;
  }

  /* ---------- Darstellung ---------- */
  let root = null;

  function render(el) {
    root = el;
    const v = S.v;
    if (!v.mails || v.mailsSig !== S.dataSignature()) generate();
    const series = v.mode === 'series';
    const n = v.mails.main.length;
    el.innerHTML = `
      ${ui.stepHead(4, series ? `${n} E-Mails prüfen` : 'E-Mail prüfen', 'So kommt die E-Mail beim Empfänger an. Mit „Bearbeiten“ änderst du Empfänger, Betreff, Text und Anhänge. „In Outlook öffnen“ lädt einen fertigen Entwurf (.eml) herunter, den Outlook beim Öffnen direkt als neue E-Mail anzeigt.')}
      ${series ? `
        <div class="series">
          <aside class="series-list card">
            <div class="series-list-head">
              <strong>${n} Empfänger</strong>
              <button type="button" class="btn btn-primary btn-sm" data-action="zip">${icon('zip')}Alle als ZIP</button>
            </div>
            <ol id="s4-list"></ol>
          </aside>
          <div id="s4-main"></div>
        </div>` : '<div id="s4-main"></div>'}
      <section class="card admin-toggle">
        <label class="check"><input type="checkbox" id="s4-admin" ${v.adminEnabled ? 'checked' : ''}> <span><strong>Zusätzliche E-Mail für Administration erstellen</strong><br><span class="muted">Interne E-Mail mit allen erfassten Vorgangsdaten an ${U.escapeHtml(S.data.settings.adminMail.to || 'die Administration')}.</span></span></label>
      </section>
      <div id="s4-admin-mail"></div>
      ${ui.stepNav(4, 'Weiter zu CRM & Archiv', true, '')}`;

    el.querySelector('#s4-admin').addEventListener('change', (e) => {
      v.adminEnabled = e.target.checked;
      if (v.adminEnabled && !v.mails.admin) v.mails.admin = buildAdminMail();
      renderAdmin();
      S.emit('change');
    });
    if (!el.dataset.bound) { el.addEventListener('click', onClick); el.dataset.bound = '1'; }
    renderMain();
    renderAdmin();
  }

  function currentMain() { const v = S.v; return v.mails.main[Math.min(v.seriesIdx, v.mails.main.length - 1)]; }

  function renderList() {
    const list = root && root.querySelector('#s4-list');
    if (!list) return;
    const v = S.v;
    list.innerHTML = v.mails.main.map((m, i) => `
      <li class="${i === v.seriesIdx ? 'is-active' : ''}">
        <button type="button" data-action="pick" data-i="${i}">
          <span class="sl-name">${U.escapeHtml(m.label)}</span>
          <span class="sl-mail">${U.escapeHtml(m.email)}</span>
        </button>
        <span class="sl-state">${m.edited ? `<span class="tag" title="bearbeitet">${icon('edit')}</span>` : ''}${v.opened[m.id] ? `<span class="tag tag-ok" title="Entwurf erstellt ${U.escapeHtml(v.opened[m.id])}">${icon('check')}</span>` : ''}</span>
        <button type="button" class="btn btn-ghost btn-icon" data-action="open" data-id="${m.id}" title="In Outlook öffnen" aria-label="E-Mail an ${U.escapeHtml(m.label)} in Outlook öffnen">${icon('open')}</button>
      </li>`).join('');
  }

  function renderMain() {
    renderList();
    const host = root.querySelector('#s4-main');
    const m = currentMain();
    host.innerHTML = '';
    host.appendChild(mailCard(m, S.v.mode === 'series' ? `E-Mail ${S.v.seriesIdx + 1} von ${S.v.mails.main.length}` : 'E-Mail an den Gesprächspartner'));
  }

  function renderAdmin() {
    const host = root.querySelector('#s4-admin-mail');
    host.innerHTML = '';
    if (S.v.adminEnabled && S.v.mails.admin) host.appendChild(mailCard(S.v.mails.admin, 'Administrations-E-Mail (intern)'));
  }

  function refreshAttachments() {
    if (!root || !root.isConnected) return;
    root.querySelectorAll('.mail').forEach((card) => {
      const m = findMail(card.dataset.id);
      if (!m) return;
      const holder = card.querySelector('.mail-atts');
      if (holder) holder.outerHTML = attachmentsHtml(m, !!editors[m.id]);
    });
  }

  function findMail(id) {
    const v = S.v;
    if (!v.mails) return null;
    return v.mails.main.find((m) => m.id === id) || (v.mails.admin && v.mails.admin.id === id ? v.mails.admin : null);
  }

  const addrChips = (str) => {
    const list = EA.eml.parseAddressList(str);
    if (!list.length) return '<span class="muted">–</span>';
    return list.map((a) => `<span class="addr ${U.isEmail(a.email) ? '' : 'addr-bad'}" title="${U.escapeHtml(a.email)}">${a.name ? `${U.escapeHtml(a.name)} <small>${U.escapeHtml(a.email)}</small>` : U.escapeHtml(a.email)}</span>`).join('');
  };

  function attachmentsHtml(m, editing) {
    const atts = (editing ? editors[m.id].draft.attachments : m.attachments);
    return `<div class="mail-atts">
      ${atts.map((a) => `
        <div class="att ${a.status === 'error' ? 'att-error' : ''}">
          <span class="att-icon">PDF</span>
          <span class="att-meta"><span class="att-name">${U.escapeHtml(a.fileName)}</span>
            <span class="att-size">${a.status === 'loading' ? '<span class="spinner"></span>wird geladen …' : a.status === 'error' ? 'nicht geladen: ' + U.escapeHtml(a.error) : U.formatBytes(a.size)}${a.source === 'template' && a.status !== 'error' ? ' · Vorlage' : ''}</span></span>
          ${a.status === 'ok' && a.bytes ? `<button type="button" class="btn btn-ghost btn-icon" data-action="view-att" data-mail="${m.id}" data-att="${a.id}" title="PDF ansehen" aria-label="PDF ${U.escapeHtml(a.fileName)} ansehen">${icon('eye')}</button>` : ''}
          ${editing ? `<button type="button" class="btn btn-ghost btn-icon" data-action="rm-att" data-mail="${m.id}" data-att="${a.id}" aria-label="Anhang ${U.escapeHtml(a.fileName)} entfernen">${icon('x')}</button>` : ''}
        </div>`).join('')}
      ${editing ? `<label class="att att-add"><input type="file" accept="application/pdf,.pdf" multiple hidden data-action="add-att" data-mail="${m.id}">${icon('plus')}<span>PDF hinzufügen</span></label>` : ''}
      ${!atts.length && !editing ? '<span class="muted small">Kein Anhang</span>' : ''}
    </div>`;
  }

  function mailCard(m, title) {
    const ed = editors[m.id];
    const card = document.createElement('article');
    card.className = 'mail' + (ed ? ' is-editing' : '') + (m.kind === 'admin' ? ' mail-admin' : '');
    card.dataset.id = m.id;
    const opened = S.v.opened[m.id];
    card.innerHTML = `
      <header class="mail-bar">
        <div class="mail-bar-title">${icon(m.kind === 'admin' ? 'archive' : 'mail')}<strong>${U.escapeHtml(title)}</strong>${m.edited ? '<span class="tag">bearbeitet</span>' : ''}${opened ? `<span class="tag tag-ok">${icon('check')}Entwurf erstellt</span>` : ''}</div>
        <div class="mail-bar-actions">
          ${ed ? `
            <button type="button" class="btn" data-action="cancel" data-id="${m.id}">Verwerfen</button>
            <button type="button" class="btn btn-primary" data-action="apply" data-id="${m.id}">${icon('check')}Übernehmen</button>`
          : `
            <button type="button" class="btn" data-action="edit" data-id="${m.id}">${icon('edit')}Bearbeiten</button>
            <button type="button" class="btn btn-primary" data-action="open" data-id="${m.id}">${icon('open')}In Outlook öffnen</button>`}
        </div>
      </header>
      ${m.missing && m.missing.length ? `<div class="alert alert-warn">${icon('alert')}Nicht ersetzte Platzhalter: ${m.missing.map((x) => `<code>{{${U.escapeHtml(x)}}}</code>`).join(' ')} – bitte im Bearbeiten-Modus prüfen.</div>` : ''}
      <div class="mail-head">
        ${ed ? `
          <label class="mh-row"><span class="mh-k">An</span><input class="input" data-f="to" value="${U.escapeHtml(ed.draft.to)}"></label>
          <label class="mh-row"><span class="mh-k">CC</span><input class="input" data-f="cc" value="${U.escapeHtml(ed.draft.cc)}" placeholder="optional, mehrere mit ; trennen"></label>
          <label class="mh-row"><span class="mh-k">Betreff</span><input class="input" data-f="subject" value="${U.escapeHtml(ed.draft.subject)}"></label>
          <span class="err mh-err" role="alert"></span>`
        : `
          <div class="mh-row"><span class="mh-k">An</span><span class="mh-v">${addrChips(m.to)}</span></div>
          ${m.cc ? `<div class="mh-row"><span class="mh-k">CC</span><span class="mh-v">${addrChips(m.cc)}</span></div>` : ''}
          <div class="mh-row mh-subject"><span class="mh-k">Betreff</span><span class="mh-v">${U.escapeHtml(m.subject) || '<span class="muted">(kein Betreff)</span>'}</span></div>`}
      </div>
      ${ed ? '<div class="mail-editor"></div>' : `<div class="mail-body">${m.html}</div>`}
      ${attachmentsHtml(m, !!ed)}`;
    if (ed) {
      ed.rte = EA.editor.create(card.querySelector('.mail-editor'), { html: ed.draft.html, minHeight: 260, label: 'E-Mail-Text', onChange: (h) => { ed.draft.html = h; } });
      card.querySelectorAll('[data-f]').forEach((inp) => inp.addEventListener('input', () => { ed.draft[inp.dataset.f] = inp.value; }));
      const fileInput = card.querySelector('[data-action="add-att"]');
      fileInput.addEventListener('change', () => addAttachments(m, fileInput.files));
    }
    return card;
  }

  function rerenderCard(m) {
    const old = root.querySelector(`.mail[data-id="${m.id}"]`);
    if (!old) return;
    const title = old.querySelector('.mail-bar-title strong').textContent;
    old.replaceWith(mailCard(m, title));
    renderList();
  }

  async function addAttachments(m, files) {
    const ed = editors[m.id];
    for (const file of Array.from(files || [])) {
      if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { U.toast(`${file.name} ist keine PDF-Datei.`, 'error'); continue; }
      if (file.size > 20 * 1024 * 1024) { U.toast(`${file.name} ist größer als 20 MB.`, 'error'); continue; }
      const bytes = new Uint8Array(await U.readFileAsArrayBuffer(file));
      ed.draft.attachments.push({ id: U.uuid(), source: 'user', fileName: file.name, size: bytes.length, bytes, status: 'ok' });
    }
    const card = root.querySelector(`.mail[data-id="${m.id}"]`);
    card.querySelector('.mail-atts').outerHTML = attachmentsHtml(m, true);
    card.querySelector('[data-action="add-att"]').addEventListener('change', (e) => addAttachments(m, e.target.files));
  }

  function validateDraft(d) {
    const to = EA.eml.parseAddressList(d.to);
    const cc = EA.eml.parseAddressList(d.cc);
    if (!to.length) return 'Bitte mindestens einen Empfänger im Feld „An“ angeben.';
    const bad = to.concat(cc).filter((a) => !U.isEmail(a.email));
    if (bad.length) return 'Ungültige Adresse: ' + bad.map((a) => a.email).join(', ');
    return '';
  }

  /* ---------- Outlook / ZIP ---------- */
  async function ensureAttachments(mails) {
    if (pdfPromise) await pdfPromise;
    const failed = mails.flatMap((m) => m.attachments.filter((a) => a.status === 'error' || !a.bytes));
    if (!failed.length) return true;
    return ui.confirmBox('Anhang fehlt', `Folgende Anhänge konnten nicht geladen werden: ${Array.from(new Set(failed.map((a) => a.fileName))).join(', ')}. Ohne diese Anhänge fortfahren?`, 'Ohne Anhang fortfahren');
  }

  function emlFor(m) {
    return EA.eml.build({ to: m.to, cc: m.cc, subject: m.subject, html: m.html, attachments: m.attachments.filter((a) => a.bytes).map((a) => ({ fileName: a.fileName, mime: 'application/pdf', bytes: a.bytes })) });
  }
  function emlName(m, idx) {
    const f = S.v.fields;
    return EA.eml.fileName([idx != null ? String(idx + 1).padStart(2, '0') : null, f.kundennummer, m.kind === 'admin' ? 'Administration' : S.template().name, m.kind === 'admin' ? null : m.fileBase]);
  }

  async function openInOutlook(m) {
    if (editors[m.id]) { U.toast('Bitte zuerst die Bearbeitung übernehmen oder verwerfen.', 'warn'); return; }
    const err = validateDraft(m);
    if (err) { U.toast(err, 'error'); return; }
    if (!(await ensureAttachments([m]))) return;
    const idx = m.kind === 'main' && S.v.mode === 'series' ? S.v.mails.main.indexOf(m) : null;
    U.download(EA.eml.toBlob(emlFor(m)), emlName(m, idx));
    S.v.opened[m.id] = U.stamp();
    U.toast('Entwurf heruntergeladen. Öffne die .eml-Datei – Outlook zeigt sie als neue, versandfertige E-Mail.', 'ok');
    rerenderCard(m);
    S.emit('change');
  }

  async function downloadZip() {
    const v = S.v;
    if (Object.keys(editors).length) { U.toast('Bitte zuerst alle Bearbeitungen übernehmen oder verwerfen.', 'warn'); return; }
    if (typeof window.JSZip !== 'function') { U.toast('JSZip wurde nicht geladen.', 'error'); return; }
    const mails = v.mails.main.slice();
    const bad = mails.map((m) => ({ m, e: validateDraft(m) })).filter((x) => x.e);
    if (bad.length) { U.toast(`${bad.length} E-Mail(s) haben ungültige Empfänger, z. B. ${bad[0].m.label}: ${bad[0].e}`, 'error'); return; }
    if (!(await ensureAttachments(mails))) return;
    const zip = new window.JSZip();
    const used = new Set();
    mails.forEach((m, i) => {
      let name = emlName(m, i);
      while (used.has(name)) name = name.replace(/\.eml$/, '_2.eml');
      used.add(name);
      zip.file(name, emlFor(m));
    });
    if (v.adminEnabled && v.mails.admin && !validateDraft(v.mails.admin)) zip.file('00_' + emlName(v.mails.admin), emlFor(v.mails.admin));
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    U.download(blob, U.safeFileName(`Serie_${v.fields.kundennummer}_${S.template().name}_${U.stampCompact()}`) + '.zip');
    const stamp = U.stamp();
    mails.forEach((m) => { v.opened[m.id] = stamp; });
    U.toast(`${mails.length} Entwürfe als ZIP heruntergeladen. Nach dem Entpacken lässt sich jede .eml einzeln in Outlook öffnen.`, 'ok');
    renderMain();
    S.emit('change');
  }

  function viewAttachment(m, attId) {
    const atts = editors[m.id] ? editors[m.id].draft.attachments : m.attachments;
    const a = atts.find((x) => x.id === attId);
    if (!a || !a.bytes) return;
    const url = URL.createObjectURL(new Blob([a.bytes], { type: 'application/pdf' }));
    ui.modal({ title: a.fileName, wide: true, html: `<iframe class="pdf-frame" src="${url}" title="${U.escapeHtml(a.fileName)}"></iframe>`, buttons: [{ label: 'Schließen', value: true, primary: true }] })
      .then(() => URL.revokeObjectURL(url));
  }

  /* ---------- Klicks ---------- */
  function onClick(e) {
    const b = e.target.closest('[data-action]');
    if (!b || !root.contains(b) || b.tagName === 'INPUT') return;
    const a = b.dataset.action;
    const v = S.v;
    if (a === 'pick') { v.seriesIdx = Number(b.dataset.i); renderMain(); return; }
    if (a === 'zip') { downloadZip(); return; }
    const m = findMail(b.dataset.id || b.dataset.mail);
    if (!m) return;
    if (a === 'open') openInOutlook(m);
    else if (a === 'edit') {
      editors[m.id] = { draft: { to: m.to, cc: m.cc, subject: m.subject, html: m.html, attachments: m.attachments.slice() } };
      rerenderCard(m);
    } else if (a === 'cancel') { delete editors[m.id]; rerenderCard(m); }
    else if (a === 'apply') {
      const d = editors[m.id].draft;
      d.to = d.to.trim(); d.cc = d.cc.trim();
      const err = validateDraft(d);
      if (err) { const box = root.querySelector(`.mail[data-id="${m.id}"] .mh-err`); if (box) box.textContent = err; return; }
      Object.assign(m, { to: d.to, cc: d.cc, subject: d.subject, html: U.sanitizeHtml(d.html), attachments: d.attachments, edited: true, missing: PH.tokens(d.subject + d.html + d.to + d.cc) });
      delete editors[m.id];
      delete v.opened[m.id];
      rerenderCard(m);
      U.toast('Änderungen übernommen.', 'ok');
    } else if (a === 'rm-att') {
      const ed = editors[m.id];
      ed.draft.attachments = ed.draft.attachments.filter((x) => x.id !== b.dataset.att);
      const card = root.querySelector(`.mail[data-id="${m.id}"]`);
      card.querySelector('.mail-atts').outerHTML = attachmentsHtml(m, true);
      card.querySelector('[data-action="add-att"]').addEventListener('change', (ev) => addAttachments(m, ev.target.files));
    } else if (a === 'view-att') viewAttachment(m, b.dataset.att);
  }

  /** Für Schritt 5: Liste aller (ggf. bearbeiteten) E-Mails */
  function allMails() {
    const v = S.v;
    if (!v.mails) return [];
    return v.mails.main.concat(v.adminEnabled && v.mails.admin ? [v.mails.admin] : []);
  }

  EA.steps[4] = { render, generate, allMails, isEditing: () => Object.keys(editors).length > 0 };
})(window.EA = window.EA || {});

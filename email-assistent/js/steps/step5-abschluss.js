/* Schritt 5 – CRM-Links, CRM-Mustertext, Archivierung und Vorgangsprotokoll */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon, PH = EA.ph;

  function crmContext() {
    const v = S.v, t = S.template();
    const ctx = PH.buildContext(v, t, null);
    const recips = S.validRecipients();
    const mails = EA.steps[4].allMails().filter((m) => m.kind === 'main');
    ctx.Empfaenger = v.mode === 'single'
      ? `${v.fields.gespraechspartner} <${v.fields.email}>` + (S.euPairsFilled().length ? ' + ' + S.euPairsFilled().map((p) => p.name).join(', ') : '')
      : `${recips.length} Empfänger (CSV: ${v.csv.fileName})`;
    ctx.Modus = v.mode === 'single' ? 'Einzel-E-Mail' : 'Serie';
    const att = mails[0] ? mails[0].attachments.map((a) => a.fileName) : [];
    ctx.Anhang = att.length ? att.join(', ') : 'ohne';
    if (v.mode === 'series') { ctx.Gespraechspartner = ctx.Empfaenger; }
    return ctx;
  }

  function buildRecord() {
    const v = S.v, t = S.template();
    return {
      format: 'email-assistent-vorgang', version: 1,
      id: v.id, createdAt: v.createdAt, archivedAt: v.archived ? v.archived.at : null,
      user: S.user || null,
      template: { id: t.id, name: t.name, category: t.category, partnerType: t.partnerType || null },
      checklist: t.checklist.map((c) => ({ text: c.text, bestaetigt: !!v.checks[c.id] })),
      checklistConfirmedAt: v.checksConfirmedAt,
      mode: v.mode,
      fields: U.clone(v.fields),
      euPairs: S.euPairsFilled(),
      csvFile: v.mode === 'series' && v.csv ? v.csv.fileName : null,
      recipients: S.validRecipients().map((r) => ({ name: r.name, email: r.email })),
      mails: EA.steps[4].allMails().map((m, i) => ({
        kind: m.kind, to: m.to, cc: m.cc, subject: m.subject,
        attachments: m.attachments.map((a) => ({ fileName: a.fileName, size: a.size || null })),
        edited: !!m.edited, outlookDraftAt: v.opened[m.id] || null, text: i === 0 || m.kind === 'admin' ? U.htmlToText(m.html) : undefined,
      })),
      adminMail: !!(v.adminEnabled && v.mails && v.mails.admin),
      crmText: v.crmText,
    };
  }

  function recordToText(r) {
    const f = r.fields;
    const line = '─'.repeat(60);
    const out = [
      'VORGANGSPROTOKOLL – E-Mail-Assistent', line,
      `Vorgangs-ID:        ${r.id}`,
      `Angelegt:           ${U.stamp(new Date(r.createdAt))}`,
      r.archivedAt ? `Archiviert:         ${U.stamp(new Date(r.archivedAt))}` : null,
      r.user && r.user.name ? `Bearbeiter:         ${r.user.name}${r.user.email ? ' <' + r.user.email + '>' : ''}` : null,
      `Vorlage:            ${r.template.name} (${r.template.category === 'standard' ? 'Standard' : 'Ansprechpartner: ' + r.template.partnerType})`,
      '', 'DATEN', line,
      `Kundennummer:       ${f.kundennummer}`,
      `Produkt:            ${f.produkt}`,
      `Datum:              ${U.isoToDe(f.datumIso)}`,
      `Gesprächspartnertyp:${' '}${f.typ}`,
      r.mode === 'single' ? `Gesprächspartner:   ${[f.anrede, f.gespraechspartner].filter(Boolean).join(' ')} <${f.email}>` : `Serie aus CSV:      ${r.csvFile} (${r.recipients.length} Empfänger)`,
      ...(r.euPairs.length ? ['Weitere EU-Ansprechpartner:'].concat(r.euPairs.map((p, i) => `  ${i + 2}. ${p.name} <${p.email}>`)) : []),
      '', 'VORABPRÜFUNG', line,
      ...r.checklist.map((c) => `[${c.bestaetigt ? 'x' : ' '}] ${c.text}`),
      r.checklistConfirmedAt ? `bestätigt am ${U.stamp(new Date(r.checklistConfirmedAt))}` : null,
      '', `E-MAILS (${r.mails.length})`, line,
    ];
    r.mails.forEach((m, i) => {
      out.push(`#${i + 1} ${m.kind === 'admin' ? '(Administration) ' : ''}An: ${m.to}`);
      if (m.cc) out.push(`   CC: ${m.cc}`);
      out.push(`   Betreff: ${m.subject}`);
      out.push(`   Anhänge: ${m.attachments.length ? m.attachments.map((a) => a.fileName).join(', ') : 'keine'}`);
      out.push(`   Outlook-Entwurf: ${m.outlookDraftAt || 'nicht erstellt'}${m.edited ? ' · manuell bearbeitet' : ''}`);
    });
    if (r.recipients.length && r.mode === 'series') {
      out.push('', 'EMPFÄNGERLISTE', line);
      r.recipients.forEach((p, i) => out.push(`${String(i + 1).padStart(2, ' ')}. ${p.name} <${p.email}>`));
    }
    if (r.crmText) out.push('', 'CRM-TEXT', line, r.crmText);
    if (r.mails[0]) out.push('', 'TEXT DER ERSTEN E-MAIL', line, r.mails[0].text);
    return out.filter((x) => x !== null).join('\r\n');
  }

  function recordToPrintHtml(r) {
    const f = r.fields;
    const row = (k, v) => `<tr><th>${U.escapeHtml(k)}</th><td>${v}</td></tr>`;
    return `<div class="print-doc">
      <h1>Vorgangsprotokoll</h1>
      <p class="print-sub">${U.escapeHtml(r.id)} · erstellt ${U.escapeHtml(U.stamp(new Date(r.createdAt)))}${r.user && r.user.name ? ' · ' + U.escapeHtml(r.user.name) : ''}</p>
      <h2>Vorgang</h2>
      <table>${row('Vorlage', U.escapeHtml(r.template.name))}${row('Kundennummer', U.escapeHtml(f.kundennummer))}${row('Produkt', U.escapeHtml(f.produkt))}${row('Datum', U.escapeHtml(U.isoToDe(f.datumIso)))}${row('Gesprächspartnertyp', U.escapeHtml(f.typ))}
        ${r.mode === 'single' ? row('Gesprächspartner', U.escapeHtml([f.anrede, f.gespraechspartner].filter(Boolean).join(' ')) + ' &lt;' + U.escapeHtml(f.email) + '&gt;') : row('Serie', U.escapeHtml(r.csvFile) + ' – ' + r.recipients.length + ' Empfänger')}
        ${r.euPairs.length ? row('Weitere EU-Ansprechpartner', r.euPairs.map((p) => U.escapeHtml(p.name) + ' &lt;' + U.escapeHtml(p.email) + '&gt;').join('<br>')) : ''}
        ${row('Archiviert', r.archivedAt ? U.escapeHtml(U.stamp(new Date(r.archivedAt))) : 'nein')}</table>
      <h2>Vorabprüfung</h2>
      <ul>${r.checklist.map((c) => `<li>${c.bestaetigt ? '☑' : '☐'} ${U.escapeHtml(c.text)}</li>`).join('')}</ul>
      <h2>E-Mails</h2>
      <table><thead><tr><th>#</th><th>An / CC</th><th>Betreff</th><th>Anhänge</th><th>Entwurf</th></tr></thead><tbody>
      ${r.mails.map((m, i) => `<tr><td>${i + 1}${m.kind === 'admin' ? ' (Admin)' : ''}</td><td>${U.escapeHtml(m.to)}${m.cc ? '<br><small>CC: ' + U.escapeHtml(m.cc) + '</small>' : ''}</td><td>${U.escapeHtml(m.subject)}</td><td>${U.escapeHtml(m.attachments.map((a) => a.fileName).join(', ') || '–')}</td><td>${U.escapeHtml(m.outlookDraftAt || '–')}</td></tr>`).join('')}
      </tbody></table>
      ${r.crmText ? `<h2>CRM-Text</h2><pre>${U.escapeHtml(r.crmText)}</pre>` : ''}
    </div>`;
  }

  function printRecord(r) {
    const area = document.getElementById('print-area');
    area.innerHTML = recordToPrintHtml(r);
    document.body.classList.add('is-printing');
    const done = () => { document.body.classList.remove('is-printing'); area.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); setTimeout(done, 500); }, 50);
  }

  function downloads(r) {
    const base = U.safeFileName(`Vorgang_${r.fields.kundennummer}_${r.id}`);
    return {
      json: () => U.download(JSON.stringify(r, null, 2), base + '.json', 'application/json'),
      txt: () => U.download('﻿' + recordToText(r), base + '.txt', 'text/plain;charset=utf-8'),
      print: () => printRecord(r),
    };
  }

  function render(el) {
    const v = S.v, st = S.data.settings;
    const ctx = crmContext();
    if (v.crmText == null) v.crmText = PH.fill(st.crmSummaryTemplate || '', ctx, 'text');
    const links = (st.crmLinks || []).filter((l) => l.label && l.url);
    const openedCount = Object.keys(v.opened).length;
    const total = EA.steps[4].allMails().length;
    el.innerHTML = `
      ${ui.stepHead(5, 'CRM & Archiv', 'Vorgang im CRM dokumentieren und zentral archivieren.')}
      ${openedCount < total ? `<div class="alert alert-info">${icon('info')}${openedCount ? `${openedCount} von ${total} Entwürfen` : 'Noch kein Entwurf'} in Outlook erstellt. <button type="button" class="link-btn" data-go="4">Zurück zur E-Mail</button></div>` : ''}
      <section class="card">
        <h2 class="card-title">CRM-Links</h2>
        ${links.length ? `<div class="crm-grid">${links.map((l) => {
          const url = PH.fill(l.url, ctx, 'url');
          const safe = /^https?:\/\//i.test(url);
          return `<a class="crm-tile${safe ? '' : ' is-disabled'}" ${safe ? `href="${U.escapeHtml(url)}" target="_blank" rel="noopener"` : 'aria-disabled="true"'}>
            <span class="crm-ic">${icon('link')}</span>
            <span class="crm-txt"><strong>${U.escapeHtml(PH.fill(l.label, ctx, 'text'))}</strong><small>${U.escapeHtml(url.replace(/^https?:\/\//, ''))}</small></span>
            ${icon('open', 'crm-go')}</a>`;
        }).join('')}</div>` : '<p class="muted">Keine CRM-Links konfiguriert (Administration → CRM).</p>'}
      </section>
      <section class="card">
        <div class="card-title-row"><h2 class="card-title">CRM-Mustertext</h2>
          <div class="row-gap"><button type="button" class="btn btn-sm btn-ghost" id="s5-reset">${icon('refresh')}Neu erzeugen</button>
          <button type="button" class="btn btn-primary" id="s5-copy">${icon('copy')}Kopieren</button></div></div>
        <textarea class="textarea crm-text" id="s5-text" rows="${Math.min(14, v.crmText.split('\n').length + 1)}" aria-label="CRM-Mustertext">${U.escapeHtml(v.crmText)}</textarea>
      </section>
      <section class="card">
        <div class="card-title-row"><h2 class="card-title">Archivierung & Protokoll</h2>
          <span class="mode-chip">${EA.storage.mode === 'sharepoint' ? 'SharePoint-Liste „' + U.escapeHtml(EA.storage.CFG.archiveList) + '“' : 'Lokaler Browserspeicher'}</span></div>
        <div id="s5-archive-state"></div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-lg" id="s5-archive" ${v.archived ? 'disabled' : ''}>${icon('archive')}${v.archived ? 'Archiviert' : 'Vorgang archivieren'}</button>
          <span class="btn-row-sep"></span>
          <button type="button" class="btn" data-dl="json">${icon('download')}JSON</button>
          <button type="button" class="btn" data-dl="txt">${icon('download')}TXT</button>
          <button type="button" class="btn" data-dl="print">${icon('print')}Druckansicht</button>
        </div>
      </section>
      <footer class="step-nav">
        <button class="btn" type="button" data-go="4">${icon('left')}Zurück</button>
        <div class="step-nav-end"><button class="btn btn-lg" type="button" id="s5-new">${icon('refresh')}Neuen Vorgang starten</button></div>
      </footer>`;

    const ta = el.querySelector('#s5-text');
    ta.addEventListener('input', () => { v.crmText = ta.value; });
    el.querySelector('#s5-reset').addEventListener('click', () => { v.crmText = PH.fill(st.crmSummaryTemplate || '', crmContext(), 'text'); ta.value = v.crmText; });
    el.querySelector('#s5-copy').addEventListener('click', async (e) => {
      const ok = await U.copyText(ta.value);
      const b = e.currentTarget;
      if (ok) { b.innerHTML = icon('check') + 'Kopiert'; b.classList.add('is-ok'); setTimeout(() => { b.innerHTML = icon('copy') + 'Kopieren'; b.classList.remove('is-ok'); }, 2000); }
      else { ta.select(); U.toast('Kopieren nicht möglich – Text ist markiert, bitte Strg+C drücken.', 'warn'); }
    });
    el.querySelectorAll('[data-dl]').forEach((b) => b.addEventListener('click', () => downloads(buildRecord())[b.dataset.dl]()));
    el.querySelector('#s5-new').addEventListener('click', () => EA.app.newVorgang());
    el.querySelector('#s5-archive').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      b.disabled = true; b.innerHTML = '<span class="spinner"></span>Wird archiviert …';
      try {
        v.archived = { at: new Date().toISOString() };
        const rec = buildRecord();
        const res = await EA.storage.archive(rec);
        v.archived.where = res.where;
        U.toast('Vorgang archiviert.', 'ok');
        S.emit('change');
      } catch (err) {
        v.archived = null;
        U.toast('Archivieren fehlgeschlagen: ' + err.message, 'error');
      }
      b.disabled = !!v.archived;
      b.innerHTML = icon('archive') + (v.archived ? 'Archiviert' : 'Vorgang archivieren');
      renderArchiveState(el);
    });
    renderArchiveState(el);
  }

  function renderArchiveState(el) {
    const v = S.v;
    el.querySelector('#s5-archive-state').innerHTML = v.archived
      ? `<div class="alert alert-ok">${icon('check')}Archiviert am ${U.escapeHtml(U.stamp(new Date(v.archived.at)))} in ${U.escapeHtml(v.archived.where || '')}. Vorgangs-ID <code>${U.escapeHtml(v.id)}</code></div>`
      : `<p class="muted">Speichert Vorgangsdaten, Empfänger, Betreffzeilen, Anhangsnamen, Prüfbestätigung und CRM-Text. Vorgangs-ID <code>${U.escapeHtml(v.id)}</code></p>`;
  }

  EA.steps[5] = { render, buildRecord, recordToText, printRecord, downloads };
})(window.EA = window.EA || {});

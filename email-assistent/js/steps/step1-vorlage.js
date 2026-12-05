/* Schritt 1 – Vorlage wählen, Vertragshinweise und Prozessbeschreibung anzeigen */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;

  function pdfBadge(t, big) {
    if (!t.pdf || t.pdf.source === 'none') return '';
    const name = t.pdf.fileName || 'PDF';
    return `<span class="badge badge-pdf${big ? ' badge-lg' : ''}" title="Standard-PDF: ${U.escapeHtml(name)}">${icon('file')}${big ? U.escapeHtml(name) + (t.pdf.size ? ' · ' + U.formatBytes(t.pdf.size) : '') : 'PDF'}</span>`;
  }

  function render(el) {
    const v = S.v;
    const all = S.activeTemplates();
    const nStd = all.filter((t) => t.category === 'standard').length;
    const nAp = all.length - nStd;
    el.innerHTML = `
      ${ui.stepHead(1, 'Vorlage wählen', 'Standard-Vorlagen gelten für jeden Ansprechpartner. Ansprechpartner-Vorlagen enthalten Textbausteine je nach Typ.')}
      <div class="toolbar">
        <div class="segmented" role="tablist" aria-label="Art der Vorlage">
          <button type="button" role="tab" data-cat="standard" aria-selected="${v.category === 'standard'}">Standard-Templates <span class="count">${nStd}</span></button>
          <button type="button" role="tab" data-cat="ansprechpartner" aria-selected="${v.category === 'ansprechpartner'}">Ansprechpartner-Templates <span class="count">${nAp}</span></button>
        </div>
        <div class="chips" id="s1-types" ${v.category === 'ansprechpartner' ? '' : 'hidden'}>
          <button type="button" class="chip" data-type="" aria-pressed="${!v.typeFilter}">Alle</button>
          ${S.data.settings.partnerTypes.map((p) => `<button type="button" class="chip" data-type="${U.escapeHtml(p)}" aria-pressed="${v.typeFilter === p}">${U.escapeHtml(p)}</button>`).join('')}
        </div>
        <label class="search">${icon('search')}<input class="input" type="search" id="s1-search" placeholder="Vorlage suchen" value="${U.escapeHtml(v.search)}" aria-label="Vorlage suchen"></label>
      </div>
      <div class="tpl-grid" id="s1-grid" role="radiogroup" aria-label="Vorlagen"></div>
      <div id="s1-info"></div>
      ${ui.stepNav(1, 'Weiter zur Vorabprüfung', S.canEnter(2))}`;

    el.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
      v.category = b.dataset.cat; v.typeFilter = ''; render(el);
    }));
    el.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => {
      v.typeFilter = b.dataset.type;
      el.querySelectorAll('[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderGrid(el);
    }));
    el.querySelector('#s1-search').addEventListener('input', (e) => { v.search = e.target.value; renderGrid(el); });
    renderGrid(el);
    renderInfo(el);
  }

  function renderGrid(el) {
    const v = S.v;
    const q = v.search.trim().toLowerCase();
    const list = S.activeTemplates().filter((t) => t.category === v.category &&
      (!v.typeFilter || t.partnerType === v.typeFilter) &&
      (!q || (t.name + ' ' + (t.partnerType || '')).toLowerCase().includes(q)));
    const grid = el.querySelector('#s1-grid');
    if (!list.length) {
      grid.innerHTML = `<div class="empty">${icon('info')}<p>${S.data.templates.length ? 'Keine Vorlage passt zum Filter.' : 'Noch keine Vorlagen vorhanden. Ein Administrator kann sie unter „Administration“ anlegen.'}</p></div>`;
      return;
    }
    grid.innerHTML = list.map((t) => {
      const sel = t.id === v.templateId;
      return `<button type="button" class="tpl-card${sel ? ' is-selected' : ''}" role="radio" aria-checked="${sel}" data-id="${U.escapeHtml(t.id)}">
        <span class="tpl-card-top">
          ${t.category === 'ansprechpartner' ? `<span class="badge badge-type" data-t="${U.escapeHtml(t.partnerType || '')}">${U.escapeHtml(t.partnerType || '–')}</span>` : '<span class="badge">Standard</span>'}
          ${pdfBadge(t)}
          <span class="tpl-check">${icon('check')}</span>
        </span>
        <span class="tpl-name">${U.escapeHtml(t.name)}</span>
        <span class="tpl-meta">${t.checklist.length} Prüfpunkt${t.checklist.length === 1 ? '' : 'e'} · ${t.contractNotes.length} Hinweis${t.contractNotes.length === 1 ? '' : 'e'}</span>
      </button>`;
    }).join('');
    grid.querySelectorAll('.tpl-card').forEach((b) => b.addEventListener('click', () => select(b.dataset.id, el)));
  }

  function select(id, el) {
    const v = S.v;
    if (v.templateId === id) return;
    const prev = S.template();
    v.templateId = id;
    v.checks = {};
    v.checksConfirmedAt = null;
    v.mails = null;
    const t = S.template();
    // Typ aus Ansprechpartner-Template vorbelegen (überschreibt nur leere oder automatisch gesetzte Werte)
    if (t.category === 'ansprechpartner' && t.partnerType && (!v.fields.typ || (prev && prev.partnerType === v.fields.typ))) v.fields.typ = t.partnerType;
    renderGrid(el);
    renderInfo(el, true);
    const next = el.querySelector('.step-nav [data-go="2"]');
    if (next) next.disabled = false;
    S.emit('change');
  }

  function renderInfo(el, animate) {
    const t = S.template();
    const box = el.querySelector('#s1-info');
    if (!t) { box.innerHTML = ''; return; }
    const steps = String(t.processDescription || '').split(/\n+/).map((s) => s.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean);
    box.innerHTML = `
      <div class="info-row${animate ? ' reveal' : ''}">
        <section class="infobox infobox-warn" aria-labelledby="s1-notes-h">
          <h3 id="s1-notes-h">${icon('alert')}Hinweise zum Vertrag</h3>
          ${t.contractNotes.length ? `<ul>${t.contractNotes.map((n) => `<li>${U.escapeHtml(n)}</li>`).join('')}</ul>` : '<p class="muted">Keine besonderen Hinweise hinterlegt.</p>'}
        </section>
        <section class="infobox infobox-info" aria-labelledby="s1-proc-h">
          <h3 id="s1-proc-h">${icon('info')}So läuft der Prozess</h3>
          ${steps.length ? `<ol class="proc">${steps.map((s) => `<li>${U.escapeHtml(s)}</li>`).join('')}</ol>` : '<p class="muted">Keine Prozessbeschreibung hinterlegt.</p>'}
        </section>
      </div>
      <div class="selected-line">
        <span>Gewählt: <strong>${U.escapeHtml(t.name)}</strong></span>
        ${t.pdf && t.pdf.source !== 'none' ? `<span class="muted">Wird automatisch angehängt:</span>${pdfBadge(t, true)}` : '<span class="muted">Kein Standard-PDF hinterlegt.</span>'}
      </div>`;
  }

  EA.steps = EA.steps || {};
  EA.steps[1] = { render, pdfBadge };
})(window.EA = window.EA || {});

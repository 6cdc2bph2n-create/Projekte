/* Start, Navigation zwischen Bereichen und Schritten, Stepper und Zusammenfassung */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;

  function setView(view) {
    S.view = view;
    U.$$('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.view === view)));
    ['vorgang', 'archiv', 'admin'].forEach((v) => { U.$('#view-' + v).hidden = v !== view; });
    if (view === 'archiv') EA.archiv.render(U.$('#view-archiv'));
    if (view === 'admin') EA.admin.render(U.$('#view-admin'));
    if (view === 'vorgang') go(S.step, true);
    window.scrollTo(0, 0);
  }

  function go(step, force) {
    step = Math.max(1, Math.min(5, Number(step)));
    if (!S.canEnter(step)) {
      // auf den höchsten erreichbaren Schritt zurückfallen
      while (step > 1 && !S.canEnter(step)) step--;
    }
    if (S.step === 4 && step !== 4 && EA.steps[4].isEditing() && !force) {
      U.toast('Bitte die Bearbeitung der E-Mail zuerst übernehmen oder verwerfen.', 'warn');
      return;
    }
    S.step = step;
    U.$$('.step').forEach((s) => { s.hidden = Number(s.dataset.step) !== step; });
    EA.steps[step].render(U.$('#step-' + step));
    updateChrome();
    const stage = U.$('#step-' + step);
    const h = stage.querySelector('h1');
    if (h && !force) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: force ? 'auto' : 'smooth' });
  }

  function updateChrome() {
    U.$$('#stepper li').forEach((li) => {
      const n = Number(li.dataset.step);
      const btn = li.querySelector('button');
      const can = S.canEnter(n);
      li.classList.toggle('is-current', n === S.step);
      li.classList.toggle('is-done', S.isDone(n) && n !== S.step);
      li.classList.toggle('is-locked', !can);
      btn.disabled = !can;
      btn.setAttribute('aria-current', n === S.step ? 'step' : 'false');
      li.querySelector('.dot').innerHTML = S.isDone(n) && n !== S.step ? icon('check') : !can ? icon('lock') : String(n);
    });
    renderSummary();
  }

  function renderSummary() {
    const v = S.v, t = S.template(), f = v.fields;
    const rows = [];
    rows.push(['Vorgang', `<code>${U.escapeHtml(v.id)}</code>`]);
    rows.push(['Vorlage', t ? U.escapeHtml(t.name) : '<span class="muted">–</span>']);
    if (t && t.pdf && t.pdf.source !== 'none') rows.push(['Anhang', EA.steps[1].pdfBadge(t)]);
    if (t) {
      const done = t.checklist.filter((c) => v.checks[c.id]).length;
      rows.push(['Prüfung', `${done}/${t.checklist.length}${S.checklistDone() ? ' ' + icon('check', 'ic-ok') : ''}`]);
    }
    if (f.kundennummer) rows.push(['Kundennr.', U.escapeHtml(f.kundennummer)]);
    if (f.produkt) rows.push(['Produkt', U.escapeHtml(f.produkt)]);
    if (f.typ) rows.push(['Typ', U.escapeHtml(f.typ)]);
    if (v.mode === 'series') {
      const n = S.validRecipients().length;
      rows.push(['Serie', n ? `${n} Empfänger` : '<span class="muted">keine CSV</span>']);
    } else if (f.gespraechspartner) rows.push(['Partner', U.escapeHtml(f.gespraechspartner)]);
    const eu = S.euPairsFilled().length;
    if (eu) rows.push(['EU-Paare', String(eu)]);
    if (v.mails) {
      const total = EA.steps[4].allMails().length;
      rows.push(['Entwürfe', `${Object.keys(v.opened).length}/${total}`]);
    }
    if (v.archived) rows.push(['Archiv', icon('check', 'ic-ok') + ' archiviert']);
    U.$('#summary').innerHTML = `<h2>Zusammenfassung</h2><dl>${rows.map(([k, val]) => `<dt>${k}</dt><dd>${val}</dd>`).join('')}</dl>`;
  }

  async function reloadData() {
    S.data = await EA.storage.loadAll();
    if (S.v.templateId && !S.template()) S.v.templateId = null;
    updateChrome();
  }

  async function newVorgang() {
    const dirty = S.v.templateId && !S.v.archived;
    if (dirty && !(await ui.confirmBox('Neuer Vorgang', 'Der aktuelle Vorgang ist noch nicht archiviert. Trotzdem neu beginnen?', 'Neu beginnen', true))) return;
    S.reset();
    if (S.view !== 'vorgang') setView('vorgang'); else go(1, true);
  }

  function showModeBadge() {
    const b = U.$('#mode-badge');
    const sp = EA.storage.mode === 'sharepoint';
    b.className = 'mode-badge ' + (sp ? 'is-sp' : 'is-local');
    b.innerHTML = `<span class="dot-live"></span>${sp ? 'SharePoint' : 'Lokal'}`;
    b.title = EA.storage.message;
    const banner = U.$('#banner');
    if (!sp && EA.sp.isSharePointHost()) {
      banner.hidden = false;
      banner.innerHTML = `${icon('alert')}<span>${U.escapeHtml(EA.storage.message)} Hinweise in <code>sharepoint-setup.md</code>.</span>`;
    }
  }

  async function loadUser() {
    if (EA.storage.mode !== 'sharepoint') return;
    try {
      const u = await EA.sp.request('/_api/web/currentuser?$select=Title,Email,LoginName');
      S.user = { name: u.Title, email: u.Email };
    } catch (e) { /* ohne Benutzerinfo weiter */ }
  }

  async function start() {
    document.body.classList.add('is-loading');
    try {
      S.data = await EA.storage.init();
    } catch (e) {
      console.error(e);
      U.toast('Daten konnten nicht geladen werden: ' + e.message, 'error');
    }
    showModeBadge();
    loadUser();

    U.$$('.tab').forEach((t) => t.addEventListener('click', () => {
      if (S.view === 'admin' && EA.admin.hasUnsaved() && t.dataset.view !== 'admin') {
        ui.confirmBox('Ungespeicherte Änderungen', 'Im Template-Editor gibt es ungespeicherte Änderungen. Bereich trotzdem verlassen?', 'Verlassen', true).then((ok) => { if (ok) setView(t.dataset.view); });
        return;
      }
      setView(t.dataset.view);
    }));
    U.$$('#stepper button').forEach((b) => b.addEventListener('click', () => go(b.closest('li').dataset.step)));
    U.$('#btn-new').addEventListener('click', newVorgang);
    // Zurück/Weiter-Buttons in allen Schritten
    U.$('#view-vorgang').addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]');
      if (b && !b.disabled) go(b.dataset.go);
    });
    S.on('change', updateChrome);
    window.addEventListener('beforeunload', (e) => {
      if ((S.v.mails && !S.v.archived) || EA.admin.hasUnsaved()) { e.preventDefault(); e.returnValue = ''; }
    });

    document.body.classList.remove('is-loading');
    go(1, true);
  }

  EA.app = { go, setView, reloadData, newVorgang, updateChrome };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window.EA = window.EA || {});

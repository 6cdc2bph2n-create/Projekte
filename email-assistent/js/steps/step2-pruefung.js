/* Schritt 2 – Template-spezifische Pflicht-Checkliste */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;

  function render(el) {
    const t = S.template();
    if (!t) { el.innerHTML = ''; return; }
    const items = t.checklist;
    el.innerHTML = `
      ${ui.stepHead(2, 'Voraussetzungen prüfen', `Für <strong>${U.escapeHtml(t.name)}</strong> müssen alle Punkte erfüllt sein, bevor die Datenerfassung freigeschaltet wird.`)}
      <div class="card">
        <div class="progress-head">
          <span id="s2-count"></span>
        </div>
        <div class="progress" aria-hidden="true"><span id="s2-bar"></span></div>
        ${items.length ? `<ul class="checklist" id="s2-list">${items.map((c, i) => `
          <li><label class="check-row">
            <input type="checkbox" data-id="${U.escapeHtml(c.id)}" ${S.v.checks[c.id] ? 'checked' : ''}>
            <span class="box">${icon('check')}</span>
            <span class="txt"><span class="num">${i + 1}</span>${U.escapeHtml(c.text)}</span>
          </label></li>`).join('')}</ul>`
        : '<p class="muted pad">Für diese Vorlage sind keine Voraussetzungen hinterlegt.</p>'}
      </div>
      <p class="fineprint">${icon('info')}Mit dem Abhaken bestätigst du die Prüfung. Datum und Uhrzeit werden im Vorgangsprotokoll festgehalten.</p>
      ${ui.stepNav(2, 'Weiter zur Datenerfassung', S.checklistDone())}`;

    const update = () => {
      const done = items.filter((c) => S.v.checks[c.id]).length;
      el.querySelector('#s2-count').innerHTML = `<strong>${done} von ${items.length}</strong> Punkten erfüllt`;
      el.querySelector('#s2-bar').style.width = (items.length ? (done / items.length) * 100 : 100) + '%';
      el.querySelector('.step-nav [data-go="3"]').disabled = !S.checklistDone();
      S.v.checksConfirmedAt = S.checklistDone() ? (S.v.checksConfirmedAt || new Date().toISOString()) : null;
      S.emit('change');
    };
    el.querySelectorAll('input[type=checkbox]').forEach((cb) => cb.addEventListener('change', () => {
      S.v.checks[cb.dataset.id] = cb.checked;
      update();
    }));
    update();
  }

  EA.steps[2] = { render };
})(window.EA = window.EA || {});

/* Schritt 3 – Datenerfassung: Einzelmodus (inkl. EU-Paare) oder CSV-Serienmodus */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;
  let touched = {};
  let showAll = false;

  const field = (id, label, inner, opts) => `
    <div class="field ${opts && opts.cls ? opts.cls : ''}" data-field="${id}">
      <label for="f-${id}">${label}${opts && opts.optional ? ' <span class="opt">optional</span>' : '<span class="req" aria-hidden="true">*</span>'}</label>
      ${inner}
      ${opts && opts.hint ? `<span class="hint">${opts.hint}</span>` : ''}
      <span class="err" id="err-${id}" role="alert"></span>
    </div>`;

  function render(el) {
    const v = S.v, f = v.fields, t = S.template();
    if (!t) { el.innerHTML = ''; return; }
    touched = {};
    showAll = false;
    const types = S.data.settings.partnerTypes;
    el.innerHTML = `
      ${ui.stepHead(3, 'Daten erfassen', 'Die Angaben füllen die Platzhalter der Vorlage. Pflichtfelder sind mit * markiert.')}
      <div class="segmented segmented-lg" role="tablist" aria-label="Versandart">
        <button type="button" role="tab" data-mode="single" aria-selected="${v.mode === 'single'}">${icon('mail')}Einzelne E-Mail</button>
        <button type="button" role="tab" data-mode="series" aria-selected="${v.mode === 'series'}">${icon('users')}Serie per CSV <span class="count">bis ${EA.csv.MAX_ROWS}</span></button>
      </div>

      <section class="card">
        <h2 class="card-title">Vorgangsdaten</h2>
        <div class="form-grid">
          ${field('kundennummer', 'Kundennummer', `<input class="input" id="f-kundennummer" autocomplete="off" value="${U.escapeHtml(f.kundennummer)}" placeholder="z. B. 100245">`, { hint: 'Gilt für den gesamten Vorgang, auch im Serienversand.' })}
          ${field('produkt', 'Produkt', `<input class="input" id="f-produkt" value="${U.escapeHtml(f.produkt)}" placeholder="z. B. Cloud Business M">`)}
          ${field('datumIso', 'Datum', `<div class="date-wrap">
              <input class="input" id="f-datumIso" inputmode="numeric" placeholder="TT.MM.JJJJ" value="${U.isoToDe(f.datumIso)}" autocomplete="off">
              <button type="button" class="btn btn-icon btn-ghost date-btn" aria-label="Kalender öffnen">${icon('cal')}</button>
              <input type="date" class="date-native" tabindex="-1" aria-hidden="true" value="${f.datumIso}">
            </div>`, { hint: 'Format TT.MM.JJJJ' })}
          ${field('typ', 'Gesprächspartnertyp', `<select class="select" id="f-typ">
              <option value="">Bitte wählen …</option>
              ${types.map((p) => `<option ${f.typ === p ? 'selected' : ''}>${U.escapeHtml(p)}</option>`).join('')}
            </select>`, { hint: t.category === 'standard' ? 'Bei Standard-Vorlagen ohne Einfluss auf Textbausteine.' : 'Steuert den Textbaustein in der E-Mail.' })}
        </div>
      </section>

      <section class="card" id="s3-single" ${v.mode === 'single' ? '' : 'hidden'}>
        <h2 class="card-title">Gesprächspartner</h2>
        <div class="form-grid form-grid-3">
          ${field('anrede', 'Anrede', `<select class="select" id="f-anrede">
              <option value="">neutral</option><option ${f.anrede === 'Frau' ? 'selected' : ''}>Frau</option><option ${f.anrede === 'Herr' ? 'selected' : ''}>Herr</option>
            </select>`, { optional: true, hint: 'Für die Briefanrede' })}
          ${field('gespraechspartner', 'Name', `<input class="input" id="f-gespraechspartner" value="${U.escapeHtml(f.gespraechspartner)}" placeholder="z. B. Dr. Anna Schmidt" autocomplete="off">`)}
          ${field('email', 'E-Mail-Adresse', `<input class="input" type="email" id="f-email" value="${U.escapeHtml(f.email)}" placeholder="name@firma.de" autocomplete="off">`)}
        </div>
      </section>

      <section class="card" id="s3-series" ${v.mode === 'series' ? '' : 'hidden'}></section>

      <section class="card card-eu reveal" id="s3-eu" ${f.typ === 'EU' ? '' : 'hidden'}></section>

      <footer class="step-nav">
        <button class="btn" type="button" data-go="2">${icon('left')}Zurück</button>
        <div class="step-nav-end"><span class="step-nav-hint" id="s3-hint"></span>
        <button class="btn btn-primary btn-lg" type="button" id="s3-next">Weiter zur E-Mail-Vorschau${icon('right')}</button></div>
      </footer>`;

    // Moduswechsel
    el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      v.mode = b.dataset.mode;
      el.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      el.querySelector('#s3-single').hidden = v.mode !== 'single';
      el.querySelector('#s3-series').hidden = v.mode !== 'series';
      validate(el);
    }));

    // Einfache Felder
    ['kundennummer', 'produkt', 'gespraechspartner', 'email'].forEach((k) => {
      const inp = el.querySelector('#f-' + k);
      inp.addEventListener('input', () => { f[k] = inp.value; validate(el); });
      inp.addEventListener('blur', () => { f[k] = inp.value.trim(); inp.value = f[k]; touched[k] = true; validate(el); });
    });
    el.querySelector('#f-anrede').addEventListener('change', (e) => { f.anrede = e.target.value; S.emit('change'); });
    el.querySelector('#f-typ').addEventListener('change', (e) => {
      f.typ = e.target.value; touched.typ = true;
      const eu = el.querySelector('#s3-eu');
      eu.hidden = f.typ !== 'EU';
      if (f.typ === 'EU') renderEu(el);
      validate(el);
    });

    // Datum: Texteingabe TT.MM.JJJJ + nativer Kalender
    const dText = el.querySelector('#f-datumIso');
    const dNative = el.querySelector('.date-native');
    const parseDe = (s) => {
      const m = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(s.trim());
      if (!m) return '';
      const y = m[3].length === 2 ? '20' + m[3] : m[3];
      const iso = `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      const d = new Date(iso + 'T12:00:00');
      return !isNaN(d) && d.getDate() === Number(m[1]) ? iso : '';
    };
    dText.addEventListener('input', () => { f.datumIso = parseDe(dText.value); validate(el); });
    dText.addEventListener('blur', () => { touched.datumIso = true; if (f.datumIso) dText.value = U.isoToDe(f.datumIso); dNative.value = f.datumIso; validate(el); });
    el.querySelector('.date-btn').addEventListener('click', () => {
      dNative.value = f.datumIso || U.todayIso();
      try { dNative.showPicker(); } catch (e) { dNative.focus(); dNative.click(); }
    });
    dNative.addEventListener('change', () => { f.datumIso = dNative.value; dText.value = U.isoToDe(dNative.value); touched.datumIso = true; validate(el); });

    el.querySelector('#s3-next').addEventListener('click', () => {
      if (S.dataValid()) { EA.app.go(4); return; }
      showAll = true;
      validate(el);
      const first = el.querySelector('[aria-invalid="true"], .dropzone.is-invalid');
      if (first) { first.focus && first.focus(); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });

    renderSeries(el);
    if (f.typ === 'EU') renderEu(el);
    validate(el);
  }

  /* ---------- EU: zusätzliche Paare Name + E-Mail ---------- */
  function renderEu(el) {
    const v = S.v;
    const box = el.querySelector('#s3-eu');
    const t = S.template();
    const how = { cc: 'werden in CC gesetzt', to: 'werden zusätzlich ins An-Feld gesetzt', none: 'stehen nur über Platzhalter zur Verfügung' }[t.euPairsAs || 'cc'];
    box.innerHTML = `
      <div class="card-title-row"><h2 class="card-title">${icon('users')}Weitere EU-Ansprechpartner</h2><span class="badge badge-type" data-t="EU">EU</span></div>
      <p class="muted">Jedes Paar aus Name und E-Mail gehört zusammen. Die Adressen ${how} und sind als <code>{{Name_2}}</code>/<code>{{Email_2}}</code>, <code>{{Name_3}}</code>/<code>{{Email_3}}</code> … sowie <code>{{EU_Liste}}</code> verfügbar.</p>
      <div class="pairs" id="s3-pairs">
        ${v.euPairs.map((p, i) => `
          <div class="pair" data-i="${i}">
            <span class="pair-no">${i + 2}.</span>
            <div class="field"><label for="eu-n-${i}" class="sr-only">${i + 2}. Name</label><input class="input" id="eu-n-${i}" data-k="name" placeholder="${i + 2}. Name" value="${U.escapeHtml(p.name)}"><span class="err" id="err-eu_name_${i}"></span></div>
            <div class="field"><label for="eu-e-${i}" class="sr-only">${i + 2}. E-Mail-Adresse</label><input class="input" type="email" id="eu-e-${i}" data-k="email" placeholder="${i + 2}. E-Mail-Adresse" value="${U.escapeHtml(p.email)}"><span class="err" id="err-eu_email_${i}"></span></div>
            <button type="button" class="btn btn-ghost btn-icon" data-del="${i}" aria-label="Paar ${i + 2} entfernen" ${v.euPairs.length === 1 && !p.name && !p.email ? 'disabled' : ''}>${icon('x')}</button>
          </div>`).join('')}
      </div>
      <button type="button" class="btn btn-sm" id="s3-addpair" ${v.euPairs.length >= 10 ? 'disabled' : ''}>${icon('plus')}weiteres Paar hinzufügen</button>`;
    box.querySelectorAll('.pair input').forEach((inp) => {
      const i = Number(inp.closest('.pair').dataset.i);
      inp.addEventListener('input', () => { v.euPairs[i][inp.dataset.k] = inp.value; validate(el); });
      inp.addEventListener('blur', () => { v.euPairs[i][inp.dataset.k] = inp.value.trim(); touched['eu_' + inp.dataset.k + '_' + i] = true; validate(el); });
    });
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.del);
      v.euPairs.splice(i, 1);
      if (!v.euPairs.length) v.euPairs.push({ name: '', email: '' });
      renderEu(el); validate(el);
    }));
    box.querySelector('#s3-addpair').addEventListener('click', () => {
      v.euPairs.push({ name: '', email: '' });
      renderEu(el);
      const last = box.querySelector(`#eu-n-${v.euPairs.length - 1}`);
      if (last) last.focus();
    });
  }

  /* ---------- Serie: CSV laden und prüfen ---------- */
  function renderSeries(el) {
    const v = S.v;
    const box = el.querySelector('#s3-series');
    const a = v.csv && v.csv.analysis;
    box.innerHTML = `
      <div class="card-title-row"><h2 class="card-title">Empfänger aus CSV</h2>
        <button type="button" class="btn btn-sm btn-ghost" id="s3-sample">${icon('download')}Beispiel-CSV</button></div>
      <p class="muted">Spalten: <code>Vorname</code>, <code>Nachname</code>, <code>Anrede</code>, <code>Email</code>, <code>Titel</code> · Trennzeichen <code>;</code> oder <code>,</code> · höchstens ${EA.csv.MAX_ROWS} Empfänger. Jede gültige Zeile erhält eine eigene, persönlich angesprochene E-Mail.</p>
      <label class="dropzone" id="s3-drop" tabindex="0">
        <input type="file" accept=".csv,text/csv,text/plain" id="s3-file" hidden>
        ${icon('upload')}
        <span>${v.csv ? `<strong>${U.escapeHtml(v.csv.fileName)}</strong> · andere Datei wählen oder hierher ziehen` : '<strong>CSV-Datei wählen</strong> oder hierher ziehen'}</span>
      </label>
      ${a && a.headerError ? `<div class="alert alert-error">${icon('alert')}${U.escapeHtml(a.headerError)}</div>` : ''}
      ${a && !a.headerError ? `
        <div class="csv-summary">
          <span class="pill pill-ok">${icon('check')}${a.validCount} gültig</span>
          ${a.invalidCount ? `<span class="pill pill-err">${icon('x')}${a.invalidCount} fehlerhaft – werden übersprungen</span>` : ''}
          ${a.truncated ? `<span class="pill pill-warn">${icon('alert')}Mehr als ${EA.csv.MAX_ROWS} Zeilen – nur die ersten ${EA.csv.MAX_ROWS} werden verwendet</span>` : ''}
          ${a.missingCols && a.missingCols.length ? `<span class="pill">Fehlende Spalten: ${a.missingCols.join(', ')}</span>` : ''}
          <button type="button" class="btn btn-sm btn-ghost" id="s3-clear">${icon('trash')}Liste entfernen</button>
        </div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th class="num">Zeile</th><th>Anrede</th><th>Titel</th><th>Vorname</th><th>Nachname</th><th>E-Mail</th><th>Prüfung</th></tr></thead>
          <tbody>${a.records.map((r) => `<tr class="${r.valid ? '' : 'row-invalid'}">
            <td class="num">${r.line}</td><td>${U.escapeHtml(r.data.Anrede)}</td><td>${U.escapeHtml(r.data.Titel)}</td><td>${U.escapeHtml(r.data.Vorname)}</td><td>${U.escapeHtml(r.data.Nachname)}</td><td>${U.escapeHtml(r.data.Email)}</td>
            <td>${r.valid ? `<span class="status status-ok">${icon('check')}OK</span>${r.warnings.length ? `<span class="status-note">${U.escapeHtml(r.warnings.join(', '))}</span>` : ''}` : `<span class="status status-err">${icon('x')}${U.escapeHtml(r.errors.join(', '))}</span>`}</td>
          </tr>`).join('')}</tbody></table></div>` : ''}
      <span class="err" id="err-csv" role="alert"></span>`;

    const fileInput = box.querySelector('#s3-file');
    const drop = box.querySelector('#s3-drop');
    const load = async (file) => {
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { U.toast('Die CSV-Datei ist größer als 2 MB.', 'error'); return; }
      const text = EA.csv.decode(await U.readFileAsArrayBuffer(file));
      v.csv = { fileName: file.name, analysis: EA.csv.analyse(text) };
      touched.csv = true;
      renderSeries(el); validate(el);
    };
    fileInput.addEventListener('change', () => load(fileInput.files[0]));
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => load(e.dataTransfer.files[0]));
    box.querySelector('#s3-sample').addEventListener('click', () => U.download(EA.csv.sampleCsv(), 'empfaenger-vorlage.csv', 'text/csv;charset=utf-8'));
    const clr = box.querySelector('#s3-clear');
    if (clr) clr.addEventListener('click', () => { v.csv = null; renderSeries(el); validate(el); });
  }

  /* ---------- Validierung anzeigen ---------- */
  function validate(el) {
    const errors = S.validateData();
    const show = (k) => showAll || touched[k];
    ['kundennummer', 'produkt', 'datumIso', 'typ', 'gespraechspartner', 'email'].forEach((k) => {
      const inp = el.querySelector('#f-' + k);
      const err = el.querySelector('#err-' + k);
      const msg = show(k) ? errors[k] : '';
      if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    });
    S.v.euPairs.forEach((p, i) => {
      ['name', 'email'].forEach((k) => {
        const key = `eu_${k}_${i}`;
        const msg = show(key) ? errors[key] : '';
        const inp = el.querySelector(`#eu-${k === 'name' ? 'n' : 'e'}-${i}`);
        const err = el.querySelector('#err-' + key);
        if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (err) err.textContent = msg || '';
      });
    });
    const csvErr = el.querySelector('#err-csv');
    const drop = el.querySelector('#s3-drop');
    const csvMsg = S.v.mode === 'series' && show('csv') ? errors.csv : '';
    if (csvErr) csvErr.textContent = csvMsg || '';
    if (drop) drop.classList.toggle('is-invalid', !!csvMsg);
    const n = Object.keys(errors).length;
    const hint = el.querySelector('#s3-hint');
    if (hint) hint.textContent = n ? `${n} Angabe${n === 1 ? '' : 'n'} fehlen oder sind ungültig` : (S.v.mode === 'series' ? `${S.validRecipients().length} E-Mails werden erzeugt` : '');
    S.emit('change');
  }

  EA.steps[3] = { render };
})(window.EA = window.EA || {});

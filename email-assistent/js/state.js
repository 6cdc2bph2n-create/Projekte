/* EA.state – Zustand des aktuellen Vorgangs, Freischaltregeln, kleine UI-Bausteine (Icon, Modal) */
(function (EA) {
  'use strict';
  const U = EA.util;

  function newVorgang() {
    return {
      id: 'VG-' + U.stampCompact() + '-' + U.uuid().slice(0, 4).toUpperCase(),
      createdAt: new Date().toISOString(),
      category: 'standard',
      typeFilter: '',
      search: '',
      templateId: null,
      checks: {},
      checksConfirmedAt: null,
      mode: 'single',
      fields: { kundennummer: '', produkt: '', datumIso: U.todayIso(), gespraechspartner: '', anrede: '', typ: '', email: '' },
      euPairs: [{ name: '', email: '' }],
      csv: null,            // { fileName, analysis }
      mails: null,          // { main:[Mail], admin:Mail|null }
      mailsSig: '',
      adminEnabled: false,
      seriesIdx: 0,
      opened: {},           // Mail-ID → Zeitstempel „in Outlook geöffnet“
      archived: null,
      crmText: null,
    };
  }

  const listeners = {};
  const S = {
    data: { templates: [], settings: {} },
    v: newVorgang(),
    step: 1,
    view: 'vorgang',
    admin: { loggedIn: false },

    on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); },
    emit(evt, payload) { (listeners[evt] || []).forEach((fn) => fn(payload)); },

    reset() { S.v = newVorgang(); S.step = 1; S.emit('reset'); S.emit('change'); },

    template() { return S.data.templates.find((t) => t.id === S.v.templateId) || null; },
    activeTemplates() { return S.data.templates.filter((t) => t.active); },

    /* ---------- Freischaltregeln ---------- */
    checklistDone() {
      const t = S.template();
      if (!t) return false;
      return t.checklist.every((c) => S.v.checks[c.id]);
    },
    validateData() {
      const v = S.v, f = v.fields, errors = {};
      if (!f.kundennummer.trim()) errors.kundennummer = 'Bitte die Kundennummer angeben.';
      if (!f.produkt.trim()) errors.produkt = 'Bitte das Produkt angeben.';
      if (!f.datumIso) errors.datumIso = 'Bitte ein Datum wählen.';
      if (!f.typ) errors.typ = 'Bitte den Gesprächspartnertyp wählen.';
      if (v.mode === 'single') {
        if (!f.gespraechspartner.trim()) errors.gespraechspartner = 'Bitte den Namen angeben.';
        if (!f.email.trim()) errors.email = 'Bitte die E-Mail-Adresse angeben.';
        else if (!U.isEmail(f.email)) errors.email = 'Das ist keine gültige E-Mail-Adresse.';
      } else {
        const a = v.csv && v.csv.analysis;
        if (!a || a.headerError || !a.validCount) errors.csv = 'Bitte eine CSV-Datei mit mindestens einem gültigen Empfänger laden.';
      }
      if (f.typ === 'EU') {
        v.euPairs.forEach((p, i) => {
          const any = p.name.trim() || p.email.trim();
          if (!any) return;
          if (!p.name.trim()) errors['eu_name_' + i] = 'Name fehlt.';
          if (!U.isEmail(p.email)) errors['eu_email_' + i] = p.email.trim() ? 'Ungültige E-Mail.' : 'E-Mail fehlt.';
        });
      }
      return errors;
    },
    dataValid() { return Object.keys(S.validateData()).length === 0; },
    canEnter(step) {
      if (step <= 1) return true;
      if (step === 2) return !!S.template();
      if (step === 3) return S.canEnter(2) && S.checklistDone();
      if (step === 4) return S.canEnter(3) && S.dataValid();
      if (step === 5) return S.canEnter(4) && !!S.v.mails;
      return false;
    },
    isDone(step) {
      if (step === 1) return !!S.template();
      if (step === 2) return S.checklistDone();
      if (step === 3) return S.canEnter(4);
      if (step === 4) return Object.keys(S.v.opened).length > 0;
      if (step === 5) return !!S.v.archived;
      return false;
    },
    /** Signatur der Eingaben – ändert sie sich, werden E-Mails neu erzeugt */
    dataSignature() {
      const v = S.v;
      return JSON.stringify([v.templateId, v.mode, v.fields, v.fields.typ === 'EU' ? v.euPairs : [], v.csv && v.csv.analysis && v.csv.analysis.records.filter((r) => r.valid).map((r) => r.data)]);
    },
    validRecipients() {
      const v = S.v;
      if (v.mode === 'single') return [{ name: v.fields.gespraechspartner, email: v.fields.email }];
      const a = v.csv && v.csv.analysis;
      return a ? a.records.filter((r) => r.valid).map((r) => ({ name: [r.data.Titel, r.data.Vorname, r.data.Nachname].filter(Boolean).join(' '), email: r.data.Email, row: r.data })) : [];
    },
    euPairsFilled() {
      return S.v.fields.typ === 'EU' ? S.v.euPairs.filter((p) => p.name.trim() && U.isEmail(p.email)) : [];
    },
  };

  /* ---------- UI-Bausteine ---------- */
  const icon = (name, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  /** Einfache Modalbox. Rückgabe: Promise mit dem Wert des geklickten Buttons */
  function modal(opts) {
    return new Promise((resolve) => {
      const host = document.getElementById('modal');
      const box = host.querySelector('.modal');
      box.className = 'modal' + (opts.wide ? ' modal-wide' : '');
      box.innerHTML = `
        <header class="modal-head"><h2 id="modal-title">${U.escapeHtml(opts.title || '')}</h2>
          <button class="btn btn-ghost btn-icon" data-close aria-label="Schließen">${icon('x')}</button></header>
        <div class="modal-body">${opts.html || ''}</div>
        <footer class="modal-foot">${(opts.buttons || [{ label: 'OK', value: true, primary: true }]).map((b, i) =>
          `<button class="btn ${b.primary ? 'btn-primary' : ''} ${b.danger ? 'btn-danger' : ''}" data-idx="${i}" type="${b.submit ? 'submit' : 'button'}">${U.escapeHtml(b.label)}</button>`).join('')}</footer>`;
      host.hidden = false;
      const prevFocus = document.activeElement;
      const close = (val) => {
        host.hidden = true; box.innerHTML = ''; document.removeEventListener('keydown', onKey);
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(val);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') close(undefined);
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
          const p = (opts.buttons || []).findIndex((b) => b.primary);
          if (p >= 0) { e.preventDefault(); click(p); }
        }
      };
      const click = (i) => {
        const b = (opts.buttons || [{ value: true }])[i];
        if (b.onClick) {
          const r = b.onClick(box);
          if (r === false) return;
          if (r && r.then) { r.then((ok) => { if (ok !== false) close(b.value); }); return; }
        }
        close(b.value);
      };
      box.querySelectorAll('[data-idx]').forEach((btn) => btn.addEventListener('click', () => click(Number(btn.dataset.idx))));
      box.querySelector('[data-close]').addEventListener('click', () => close(undefined));
      host.onclick = (e) => { if (e.target === host) close(undefined); };
      document.addEventListener('keydown', onKey);
      if (opts.onOpen) opts.onOpen(box);
      const first = box.querySelector('input, textarea, select') || box.querySelector('.modal-foot .btn-primary');
      if (first) setTimeout(() => first.focus(), 30);
    });
  }

  function confirmBox(title, text, okLabel, danger) {
    return modal({ title, html: `<p>${U.escapeHtml(text)}</p>`, buttons: [{ label: 'Abbrechen', value: false }, { label: okLabel || 'OK', value: true, primary: !danger, danger: !!danger }] });
  }

  /** Kopf eines Schritts */
  function stepHead(n, title, lead) {
    return `<header class="step-head"><p class="eyebrow">Schritt ${n} von 5</p><h1>${U.escapeHtml(title)}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</header>`;
  }

  /** Fußleiste mit Zurück/Weiter */
  function stepNav(n, nextLabel, nextEnabled, hint) {
    return `<footer class="step-nav">
      ${n > 1 ? `<button class="btn" type="button" data-go="${n - 1}">${icon('left')}Zurück</button>` : '<span></span>'}
      <div class="step-nav-end">${hint ? `<span class="step-nav-hint">${hint}</span>` : ''}
      ${n < 5 ? `<button class="btn btn-primary btn-lg" type="button" data-go="${n + 1}" ${nextEnabled ? '' : 'disabled'}>${U.escapeHtml(nextLabel)}${icon('right')}</button>` : ''}</div>
    </footer>`;
  }

  EA.state = S;
  EA.ui = { icon, modal, confirmBox, stepHead, stepNav, newVorgang };
})(window.EA = window.EA || {});

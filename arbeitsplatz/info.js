// Informationen: Parameter zu Benutzer, Konto, OneDrive und Rechner
(function () {
  'use strict';
  const A = window.Arbeitsplatz;
  const { $, $$, esc } = A;
  const KEY = 'arbeitsplatz.parameter.v1';

  const TOOL = { id: 'parameter', label: 'Parameter', blurb: 'Benutzername, E-Mail, OneDrive-Pfade, Ordner, Gruppen und Rechnerdaten auf einen Blick.', render };

  async function scriptText() {
    const el = document.getElementById('asset:parameter.ps1');
    if (el) return el.textContent;
    const r = await fetch('./skripte/parameter.ps1');
    if (!r.ok) throw new Error('Skript fehlt');
    return r.text();
  }

  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* Speicher voll oder gesperrt */ } }
  function clear() { try { localStorage.removeItem(KEY); } catch { } }

  function parse(text) {
    const t = String(text || '').trim().replace(/^﻿/, '');
    if (!t) throw new Error('Die Zwischenablage ist leer.');
    let d;
    try { d = JSON.parse(t); } catch { throw new Error('Das ist nicht die Ausgabe des Skripts. Bitte das Skript ausführen und danach erneut einfügen.'); }
    if (!d || d.typ !== 'arbeitsplatz-parameter' || !Array.isArray(d.bereiche)) throw new Error('Das ist nicht die Ausgabe des Skripts. Bitte das Skript ausführen und danach erneut einfügen.');
    // PowerShell schreibt einzelne Einträge manchmal ohne Liste
    d.bereiche = d.bereiche.map((b) => ({ titel: String(b.titel || ''), werte: (Array.isArray(b.werte) ? b.werte : [b.werte]).filter(Boolean).map((w) => ({ name: String(w.name || ''), wert: w.wert })) }));
    return d;
  }

  const asList = (v) => (v == null || v === '' ? [] : Array.isArray(v) ? v.map(String) : [String(v)]);

  function fmtDate(iso) {
    const d = new Date(iso);
    return isNaN(d) ? String(iso || '') : d.toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    }
  }

  // ---------- Browser ----------
  async function browserFacts() {
    const n = navigator;
    let os = null, browser = null;
    try {
      if (n.userAgentData) {
        const h = await n.userAgentData.getHighEntropyValues(['platformVersion', 'fullVersionList', 'architecture', 'bitness']);
        os = n.userAgentData.platform;
        if (os === 'Windows' && h.platformVersion) os = +h.platformVersion.split('.')[0] >= 13 ? 'Windows 11' : 'Windows 10';
        if (h.architecture) os += ' · ' + h.architecture + (h.bitness ? ' ' + h.bitness + '-Bit' : '');
        const b = (h.fullVersionList || []).find((x) => !/not.?a.?brand|chromium/i.test(x.brand)) || (h.fullVersionList || [])[0];
        if (b) browser = b.brand + ' ' + b.version;
      }
    } catch { }
    const ua = n.userAgent;
    if (!os) os = /Windows NT 10/.test(ua) ? 'Windows 10 oder 11' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : n.platform;
    if (!browser) { const m = ua.match(/(Firefox|Edg|Chrome|Safari)\/([\d.]+)/); browser = m ? m[1].replace('Edg', 'Edge') + ' ' + m[2] : ua; }
    const scr = window.screen;
    return [
      ['Betriebssystem', os],
      ['Browser', browser],
      ['Sprachen', (n.languages || [n.language]).join(', ')],
      ['Zeitzone', Intl.DateTimeFormat().resolvedOptions().timeZone],
      ['Bildschirm', scr.width + ' × ' + scr.height + ' Pixel, Skalierung ' + Math.round((window.devicePixelRatio || 1) * 100) + ' %'],
      ['Prozessorkerne', n.hardwareConcurrency ? String(n.hardwareConcurrency) : null],
      ['Arbeitsspeicher', n.deviceMemory ? 'mindestens ' + n.deviceMemory + ' GB (Browserangabe)' : null],
      ['Verbindung', n.onLine ? 'online' : 'offline'],
    ];
  }

  // ---------- Darstellung ----------
  function valueHtml(v) {
    const list = asList(v);
    if (!list.length) return '<span class="param__none">nicht ermittelt</span>';
    if (list.length === 1) return `<span class="param__text">${esc(list[0])}</span>`;
    return `<ul class="param__list">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  }

  function rowHtml(name, v, idx) {
    const has = asList(v).length > 0;
    return `<div class="param" data-search="${esc((name + ' ' + asList(v).join(' ')).toLowerCase())}">
      <dt>${esc(name)}${Array.isArray(v) && v.length > 1 ? ` <span class="param__count num">${v.length}</span>` : ''}</dt>
      <dd>${valueHtml(v)}</dd>
      ${has ? `<button class="btn btn--bare param__copy" type="button" data-copy="${idx}" aria-label="${esc(name)} kopieren">Kopieren</button>` : '<span></span>'}
    </div>`;
  }

  function asText(d) {
    const lines = ['Parameter · ' + (d.rechner || '') + ' · Stand ' + fmtDate(d.erstellt), ''];
    for (const b of d.bereiche) {
      lines.push(b.titel.toUpperCase());
      for (const w of b.werte) {
        const list = asList(w.wert);
        if (list.length <= 1) lines.push(w.name + ': ' + (list[0] || '–'));
        else { lines.push(w.name + ':'); list.forEach((x) => lines.push('  ' + x)); }
      }
      lines.push('');
    }
    return lines.join('\n');
  }

  let showSetup = false;

  async function render() {
    A.dropUrls();
    const data = load();
    const v = A.view;
    const values = [];
    const section = (title, rows, extraClass = '') => `<section class="params ${extraClass}"><h2>${esc(title)}</h2><dl>${rows.map(([n, val]) => { values.push(asList(val).join('\n')); return rowHtml(n, val, values.length - 1); }).join('')}</dl></section>`;

    const setup = `<section class="setup" aria-labelledby="setup-title">
        <h2 id="setup-title">${data ? 'Angaben neu einlesen' : 'Angaben vom Windows-Konto einlesen'}</h2>
        <p class="setup__why">Ein Browser darf Benutzername, E-Mail-Adresse und Ordnerpfade nicht selbst auslesen. Ein kurzes PowerShell-Skript sammelt sie und legt sie in die Zwischenablage. Es ändert nichts und sendet nichts.</p>
        <ol class="steps">
          <li><span class="steps__no num">1</span><div><p class="steps__title">Skript kopieren</p>
            <div class="steps__row"><button class="btn" type="button" id="copy-script">Skript kopieren</button><button class="btn btn--quiet" type="button" id="dl-script">Als Datei herunterladen</button></div>
            <details class="script"><summary>Skript ansehen</summary><pre id="script-text">wird geladen …</pre></details></div></li>
          <li><span class="steps__no num">2</span><div><p class="steps__title">In PowerShell ausführen</p>
            <p>Windows-Taste drücken, „PowerShell“ tippen, Enter. Im Fenster mit Rechtsklick einfügen und Enter drücken. Nach wenigen Sekunden erscheint „Fertig“.</p>
            <p class="steps__alt">Heruntergeladene Datei: Rechtsklick auf die Datei, „Mit PowerShell ausführen“.</p></div></li>
          <li><span class="steps__no num">3</span><div><p class="steps__title">Ergebnis hier einfügen</p>
            <textarea class="field paste" id="paste" rows="3" placeholder="Hier klicken und Strg+V drücken" spellcheck="false" aria-describedby="paste-help"></textarea>
            <div class="steps__row"><button class="btn btn--quiet" type="button" id="from-clip">Aus Zwischenablage einfügen</button></div>
            <p class="help" id="paste-help"></p></div></li>
        </ol>
      </section>`;

    let main = '';
    if (data) {
      main = `<div class="paramhead">
          <p class="paramhead__stand">Stand <span class="num">${esc(fmtDate(data.erstellt))}</span>${data.rechner ? ` · Rechner <span class="num">${esc(data.rechner)}</span>` : ''}</p>
          <div class="paramhead__actions">
            <input class="field paramhead__filter" id="filter" type="search" placeholder="Filtern, z. B. OneDrive" aria-label="Angaben filtern" autocomplete="off">
            <button class="btn btn--quiet" type="button" id="copy-all">Alles als Text kopieren</button>
            <button class="btn btn--quiet" type="button" id="renew" aria-expanded="${showSetup}">Neu einlesen</button>
            <button class="btn btn--bare" type="button" id="forget">Löschen</button>
          </div>
        </div>
        ${showSetup ? setup : ''}
        <p class="status" id="filter-empty" hidden>Keine Angabe passt zum Filter.</p>
        ${data.bereiche.map((b) => section(b.titel, b.werte.map((w) => [w.name, w.wert]))).join('')}`;
    } else {
      main = setup;
    }
    const facts = await browserFacts();
    if (!A.isCurrent(TOOL.id)) return;
    v.innerHTML = A.head(TOOL) + main + section('Aus diesem Browser', facts, 'params--browser') +
      (data ? '' : '<p class="fineprint">Die eingelesenen Angaben bleiben nur in diesem Browser auf diesem Rechner gespeichert und lassen sich jederzeit löschen.</p>');

    // Kopieren einzelner Werte
    $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
      A.toast((await copy(values[+b.dataset.copy])) ? 'Kopiert.' : 'Kopieren hat nicht geklappt.');
    }));

    if (data) {
      $('#copy-all').addEventListener('click', async () => A.toast((await copy(asText(data))) ? 'Alle Angaben als Text kopiert.' : 'Kopieren hat nicht geklappt.'));
      $('#renew').addEventListener('click', () => { showSetup = !showSetup; render(); });
      $('#forget').addEventListener('click', () => { clear(); showSetup = false; render(); A.toast('Angaben gelöscht.'); });
      $('#filter').addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        let any = false;
        $$('.params:not(.params--browser)').forEach((sec) => {
          let n = 0;
          $$('.param', sec).forEach((row) => { const hit = !q || row.dataset.search.includes(q); row.hidden = !hit; if (hit) n++; });
          sec.hidden = n === 0;
          if (n) any = true;
        });
        $('#filter-empty').hidden = any;
      });
    }
    if (!data || showSetup) bindSetup();
  }

  function bindSetup() {
    const help = $('#paste-help'), paste = $('#paste');
    scriptText().then((t) => { const pre = $('#script-text'); if (pre) pre.textContent = t; }).catch(() => {});
    $('#copy-script').addEventListener('click', async () => {
      try { A.toast((await copy(await scriptText())) ? 'Skript kopiert. Jetzt in PowerShell einfügen.' : 'Kopieren hat nicht geklappt.'); }
      catch (e) { A.toast(A.errorText(e)); }
    });
    $('#dl-script').addEventListener('click', async () => {
      // Mit BOM, damit Windows PowerShell 5.1 die Umlaute richtig liest
      const blob = new Blob(['﻿', (await scriptText()).replace(/\r?\n/g, '\r\n')], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = A.blobUrl(blob); a.download = 'arbeitsplatz-parameter.ps1';
      document.body.append(a); a.click(); a.remove();
    });
    const accept = (text) => {
      try {
        const d = parse(text);
        save(d);
        showSetup = false;
        render();
        A.toast('Angaben eingelesen.');
      } catch (e) {
        help.textContent = e.message; help.classList.add('is-error'); paste.setAttribute('aria-invalid', 'true');
      }
    };
    paste.addEventListener('paste', (e) => { e.preventDefault(); accept(e.clipboardData.getData('text')); });
    paste.addEventListener('input', () => { if (paste.value.trim().startsWith('{')) accept(paste.value); });
    $('#from-clip').addEventListener('click', async () => {
      try { accept(await navigator.clipboard.readText()); }
      catch { help.textContent = 'Der Browser erlaubt das Auslesen hier nicht. Bitte ins Feld klicken und Strg+V drücken.'; help.classList.remove('is-error'); paste.focus(); }
    });
  }

  A.register('informationen', TOOL);
})();

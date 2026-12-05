/* Archiv-Ansicht: archivierte Vorgänge auflisten, Protokolle herunterladen */
(function (EA) {
  'use strict';
  const U = EA.util, ui = EA.ui, icon = ui.icon;
  let entries = [];

  async function render(el) {
    el.innerHTML = `
      <div class="page">
        <header class="page-head">
          <div><h1>Archiv</h1><p class="lead">${EA.storage.mode === 'sharepoint' ? `Die letzten 100 Vorgänge aus der SharePoint-Liste „${U.escapeHtml(EA.storage.CFG.archiveList)}“.` : 'Lokal archivierte Vorgänge in diesem Browser.'}</p></div>
          <div class="row-gap">
            <label class="search">${icon('search')}<input class="input" type="search" id="ar-q" placeholder="Kundennummer, Produkt, Name …" aria-label="Archiv durchsuchen"></label>
            <button type="button" class="btn" id="ar-reload">${icon('refresh')}Aktualisieren</button>
          </div>
        </header>
        <div class="card card-flush" id="ar-table"><p class="pad muted"><span class="spinner"></span>Lädt …</p></div>
      </div>`;
    el.querySelector('#ar-reload').addEventListener('click', () => render(el));
    el.querySelector('#ar-q').addEventListener('input', U.debounce(() => table(el), 150));
    try {
      entries = await EA.storage.listArchive();
    } catch (e) {
      el.querySelector('#ar-table').innerHTML = `<div class="alert alert-error">${icon('alert')}Archiv konnte nicht geladen werden: ${U.escapeHtml(e.message)}</div>`;
      return;
    }
    table(el);
  }

  function table(el) {
    const q = (el.querySelector('#ar-q').value || '').toLowerCase().trim();
    const list = entries.filter((e) => !q || [e.id, e.kundennummer, e.produkt, e.partner, e.vorlage, e.typ].join(' ').toLowerCase().includes(q));
    const host = el.querySelector('#ar-table');
    if (!list.length) { host.innerHTML = `<div class="empty">${icon('archive')}<p>${entries.length ? 'Kein Vorgang passt zur Suche.' : 'Noch keine archivierten Vorgänge.'}</p></div>`; return; }
    host.innerHTML = `<div class="table-wrap table-tall"><table class="table">
      <thead><tr><th>Erstellt</th><th>Kundennr.</th><th>Produkt</th><th>Datum</th><th>Gesprächspartner</th><th>Typ</th><th>Vorlage</th><th>Modus</th><th class="num">Empf.</th><th>Protokoll</th></tr></thead>
      <tbody>${list.map((e, i) => `<tr>
        <td>${U.escapeHtml(e.erstellt)}${e.von ? `<br><small class="muted">${U.escapeHtml(e.von)}</small>` : ''}</td>
        <td><strong>${U.escapeHtml(e.kundennummer)}</strong></td><td>${U.escapeHtml(e.produkt)}</td><td>${U.escapeHtml(e.datum)}</td>
        <td>${U.escapeHtml(e.partner)}</td><td>${U.escapeHtml(e.typ)}</td><td>${U.escapeHtml(e.vorlage)}</td><td>${U.escapeHtml(e.modus)}</td><td class="num">${e.anzahl || ''}</td>
        <td class="nowrap"><button type="button" class="btn btn-sm" data-i="${entries.indexOf(e)}" data-dl="txt">TXT</button>
          <button type="button" class="btn btn-sm" data-i="${entries.indexOf(e)}" data-dl="json">JSON</button>
          <button type="button" class="btn btn-sm btn-icon" data-i="${entries.indexOf(e)}" data-dl="print" aria-label="Drucken">${icon('print')}</button></td>
      </tr>`).join('')}</tbody></table></div>`;
    host.querySelectorAll('[data-dl]').forEach((b) => b.addEventListener('click', async () => {
      try {
        const rec = await EA.storage.getArchiveRecord(entries[Number(b.dataset.i)]);
        EA.steps[5].downloads(rec)[b.dataset.dl]();
      } catch (err) { U.toast('Protokoll nicht lesbar: ' + err.message, 'error'); }
    }));
  }

  EA.archiv = { render };
})(window.EA = window.EA || {});

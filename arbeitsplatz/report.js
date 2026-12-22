// Informationen: Support-Bericht aus den eingelesenen Angaben zusammenstellen
(function () {
  'use strict';
  const A = window.Arbeitsplatz;
  const { $, $$, esc } = A;
  const SOURCES = [['parameter', 'Parameter'], ['netzwerk', 'Netzwerk und Verbindung'], ['software', 'Software und Updates']];
  const OFF_BY_DEFAULT = /^installierte programme$/i;
  const asList = (v) => (v == null || v === '' ? [] : Array.isArray(v) ? v.map(String) : [String(v)]);
  const stamp = (iso) => { const d = new Date(iso); return isNaN(d) ? String(iso || '') : d.toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }); };

  const TOOL = { id: 'support-bericht', group: 'Weitergeben', label: 'Support-Bericht', blurb: 'Die eingelesenen Angaben als eine Textdatei für Rückfragen beim IT-Support zusammenstellen.', keywords: 'ticket helpdesk fehlerbeschreibung problem melden weitergeben export text', render };
  const state = { problem: '', off: null, picked: null };

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    }
  }

  function collect(browser) {
    const secs = [];
    const gone = [];
    for (const [id, label] of SOURCES) {
      const src = window.InfoSources && window.InfoSources[id];
      const d = src && src.load();
      if (!d) { gone.push([id, label]); continue; }
      d.bereiche.forEach((b, i) => secs.push({ key: id + ':' + i, source: label, title: b.titel, rows: b.werte.map((w) => [w.name, asList(w.wert)]), stand: d.erstellt, rechner: d.rechner }));
    }
    if (browser.length) secs.push({ key: 'browser', source: 'Browser', title: 'Browser und Bildschirm', rows: browser.map(([n, v]) => [n, asList(v)]).filter(([, v]) => v.length), stand: null });
    return { secs, gone };
  }

  function build(secs, problem) {
    const first = secs.find((s) => s.rechner);
    const lines = ['SUPPORT-BERICHT', 'Erstellt: ' + stamp(new Date().toISOString()) + (first ? ' · Rechner: ' + first.rechner : ''), ''];
    if (problem.trim()) lines.push('PROBLEM', problem.trim(), '');
    let src = '';
    for (const s of secs) {
      if (s.source !== src) { src = s.source; if (s.stand) lines.push('--- ' + s.source + ' (Stand ' + stamp(s.stand) + ') ---', ''); else lines.push('--- ' + s.source + ' ---', ''); }
      lines.push(s.title.toUpperCase());
      for (const [n, v] of s.rows) {
        if (v.length <= 1) lines.push(n + ': ' + (v[0] || '–'));
        else { lines.push(n + ':'); v.forEach((x) => lines.push('  ' + x)); }
      }
      lines.push('');
    }
    return lines.join('\n').trim() + '\n';
  }

  async function render() {
    A.dropUrls();
    const parameter = window.InfoSources && window.InfoSources.parameter;
    const browser = parameter && parameter.facts ? await parameter.facts() : [];
    if (!A.isCurrent(TOOL.id)) return;
    const { secs, gone } = collect(browser);
    const s = state;
    if (!s.picked) s.picked = new Set(secs.filter((x) => !OFF_BY_DEFAULT.test(x.title)).map((x) => x.key));
    const bySource = [...new Set(secs.map((x) => x.source))];

    A.view.innerHTML = A.head(TOOL) +
      (gone.length ? `<p class="fineprint report__gone">Noch nicht eingelesen: ${gone.map(([id, l]) => `<a href="#/informationen/${id}">${esc(l)}</a>`).join(', ')}. Dort das Skript ausführen, dann erscheinen die Angaben hier.</p>` : '') +
      `<div class="frow"><label class="frow__label">Was ist das Problem? (optional)<textarea class="field" id="problem" rows="4" placeholder="z. B. Outlook startet nicht mehr seit dem Update am Dienstag">${esc(s.problem)}</textarea></label></div>
       <p class="report__lead">Diese Angaben aufnehmen. Mit einem Haken entscheidest du, was den Rechner verlässt. Im Bericht stehen auch Benutzername, E-Mail-Adresse und Pfade, wenn du „Benutzer“ und „OneDrive“ wählst.</p>
       ${bySource.map((src) => `<fieldset class="group report__group"><legend>${esc(src)}</legend>${secs.filter((x) => x.source === src).map((x) => `<label class="check"><input type="checkbox" data-key="${esc(x.key)}"${s.picked.has(x.key) ? ' checked' : ''}><span>${esc(x.title)} <span class="report__n num">${x.rows.length}</span></span></label>`).join('')}</fieldset>`).join('')}
       <div class="actions"><button class="btn" type="button" id="copy">Bericht kopieren</button><a class="btn btn--quiet" id="dl" href="#" download="support-bericht.txt">Als Textdatei speichern</a></div>
       <section class="doc" aria-label="Vorschau"><p class="doc__label">Vorschau</p><pre class="report__pre" id="pre"></pre></section>`;

    const update = () => {
      const text = build(secs.filter((x) => s.picked.has(x.key)), s.problem);
      $('#pre').textContent = text;
      A.dropUrls();
      $('#dl').href = A.blobUrl(new Blob(['\uFEFF', text.replace(/\n/g, '\r\n')], { type: 'text/plain' }));
      return text;
    };
    update();
    $('#problem').addEventListener('input', (e) => { s.problem = e.target.value; update(); });
    $$('[data-key]').forEach((c) => c.addEventListener('change', () => { c.checked ? s.picked.add(c.dataset.key) : s.picked.delete(c.dataset.key); update(); }));
    $('#copy').addEventListener('click', async () => A.toast((await copy(update())) ? 'Bericht kopiert.' : 'Kopieren hat nicht geklappt.'));
    if (!secs.length) $('#pre').textContent = 'Noch keine Angaben vorhanden. Bitte zuerst unter „Parameter“, „Netzwerk und Verbindung“ oder „Software und Updates“ einlesen.';
  }

  A.register('informationen', TOOL);
})();

// Tools: Text aus PDF und aus Bildern als gegliedertes Word-Dokument
(function () {
  'use strict';
  const A = window.Arbeitsplatz, T = window.TextCore, C = window.PdfCore;
  const { $, $$, esc, fmtSize, baseName } = A;

  const LANGS = { deu: ['Deutsch', ['deu']], eng: ['Englisch', ['eng']], 'deu+eng': ['Deutsch und Englisch', ['deu', 'eng']] };
  const IMAGE_RE = /^image\/(png|jpe?g|webp|bmp|gif)$/i;
  const IMAGE_EXT = /\.(png|jpe?g|webp|bmp|gif)$/i;
  const isImage = (f) => IMAGE_RE.test(f.type) || IMAGE_EXT.test(f.name);

  function langOptions(name, current, legend) {
    return `<fieldset class="options">
      <legend>${esc(legend)}</legend>
      ${Object.entries(LANGS).map(([k, [label]]) => `<label class="option option--compact"><input type="radio" name="${name}" value="${k}"${current === k ? ' checked' : ''}><span class="option__name">${label}</span></label>`).join('')}
    </fieldset>`;
  }

  function breakOption(checked, label) {
    return `<label class="check"><input type="checkbox" id="breaks"${checked ? ' checked' : ''}><span>${esc(label)}</span></label>`;
  }

  // Vorschau des erkannten Dokuments
  function preview(blocks) {
    const max = 250;
    const html = blocks.slice(0, max).map((b) => {
      if (b.type === 'heading') return `<h${b.level + 1} class="doc__h${b.level}">${esc(b.text)}</h${b.level + 1}>`;
      if (b.type === 'paragraph') return `<p>${esc(b.text)}</p>`;
      if (b.type === 'pagebreak') return '<hr class="doc__break" aria-label="Seitenumbruch">';
      const tag = b.ordered ? 'ol' : 'ul';
      return `<${tag}>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</${tag}>`;
    }).join('');
    const more = blocks.length > max ? `<p class="doc__more">Die Vorschau zeigt die ersten ${max} Abschnitte. Das Word-Dokument enthält alles.</p>` : '';
    return `<section class="doc" aria-label="Vorschau"><p class="doc__label">Vorschau</p><div class="doc__page">${html || '<p class="doc__more">Kein Text gefunden.</p>'}${more}</div></section>`;
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  async function showResult(container, blocks, { title, fileName, rows, note }) {
    const docx = await T.buildDocx(blocks, { title });
    const st = T.stats(blocks);
    const allRows = [...rows, ['Überschriften', String(st.headings)], ['Absätze', String(st.paragraphs)], ['Listen', String(st.lists)], ['Wörter', st.words.toLocaleString('de-DE')]];
    container.innerHTML = A.receipt({
      rows: allRows, note,
      href: A.blobUrl(docx), fileName,
      extra: st.words ? '<button class="btn btn--quiet" type="button" data-copy>Text kopieren</button>' : '',
    }) + preview(blocks);
    $('[data-copy]', container)?.addEventListener('click', async () => {
      A.toast((await copyText(T.toPlainText(blocks))) ? 'Text in die Zwischenablage kopiert.' : 'Kopieren hat nicht geklappt.');
    });
  }

  // ---------- PDF zu Word ----------
  const pdfState = { file: null, bytes: null, pages: 0, error: null, lang: 'deu', breaks: false };
  const PDF_TOOL = { id: 'pdf-zu-word', group: 'Text und Tabellen auslesen', keywords: 'docx ocr texterkennung scan umwandeln', label: 'Text aus PDF', blurb: 'Text einer PDF gegliedert als Word-Dokument, gescannte Seiten per Texterkennung.', render: renderPdf };

  async function loadPdf(file) {
    const s = pdfState;
    Object.assign(s, { file, bytes: null, pages: 0, error: null });
    renderPdf();
    try {
      const { bytes } = await C.openPlain(file);
      s.bytes = bytes;
      s.pages = await C.pageCount(bytes);
    } catch (e) {
      s.error = e instanceof C.PasswordNeeded ? 'Die Datei ist mit einem Passwort geschützt. Bitte zuerst unter „PDF entsperren“ öffnen.' : A.errorText(e);
    }
    if (s.file === file && A.isCurrent(PDF_TOOL.id)) renderPdf();
  }

  function renderPdf() {
    A.dropUrls();
    const s = pdfState, v = A.view;
    if (!s.file) {
      v.innerHTML = A.head(PDF_TOOL) + A.dropzone('drop', { label: 'PDF auswählen' }) +
        '<p class="fineprint">Erkannt werden Überschriften, Absätze und Aufzählungen. Kopf- und Fußzeilen sowie Seitenzahlen fallen weg. Tabellen und Bilder werden nicht übernommen.</p>';
      A.bindDrop($('#drop'), (f) => loadPdf(f[0]));
      return;
    }
    const loading = !s.bytes && !s.error;
    v.innerHTML = A.head(PDF_TOOL) + A.fileCard(s.file, s.pages ? ` · <span class="num">${s.pages} ${s.pages === 1 ? 'Seite' : 'Seiten'}</span>` : '') + (s.error
      ? `<p class="status is-error">${esc(s.error)}</p>`
      : loading ? '<p class="status">Datei wird gelesen …</p>' : `
        ${langOptions('lang', s.lang, 'Sprache für gescannte Seiten')}
        <div class="checks">${breakOption(s.breaks, 'Seitenumbrüche der PDF übernehmen')}</div>
        <div class="actions"><button class="btn" type="button" id="go">In Word umwandeln</button><p class="status" id="status" role="status" aria-live="polite"></p></div>
        <div id="result"></div>`);
    $('[data-act="reset"]').addEventListener('click', () => { Object.assign(s, { file: null, bytes: null, error: null }); renderPdf(); });
    if (loading || s.error) return;
    $$('input[name="lang"]').forEach((r) => r.addEventListener('change', () => { s.lang = r.value; }));
    $('#breaks').addEventListener('change', (e) => { s.breaks = e.target.checked; });
    $('#go').addEventListener('click', async (e) => {
      const status = $('#status'), result = $('#result');
      result.innerHTML = '';
      A.dropUrls();
      try {
        await A.busy(e.currentTarget, status, async (progress) => {
          const r = await T.pdfToBlocks(s.bytes, { pageBreaks: s.breaks, ocrLangs: LANGS[s.lang][1], onProgress: progress });
          progress('Word-Dokument wird geschrieben');
          const rows = [['Seiten', String(r.pages)]];
          if (r.scanned) rows.push(['Per Texterkennung gelesen', r.scanned + (r.scanned === 1 ? ' Seite' : ' Seiten')]);
          if (r.confidence != null) rows.push(['Erkennungssicherheit', Math.round(r.confidence) + ' %']);
          const note = r.scanned && r.confidence != null && r.confidence < 70
            ? 'Die Texterkennung war unsicher. Bitte das Ergebnis gegenlesen.' : '';
          await showResult(result, r.blocks, { title: baseName(s.file.name), fileName: baseName(s.file.name) + '.docx', rows, note });
          status.textContent = '';
        });
      } catch (err) { A.showError(status, err); }
    });
  }

  // ---------- Bild zu Word ----------
  const imgState = { items: [], nextId: 1, lang: 'deu', breaks: false };
  const IMG_TOOL = { id: 'bild-zu-word', group: 'Text und Tabellen auslesen', keywords: 'docx ocr texterkennung foto scan screenshot', label: 'Text aus Bild', blurb: 'Fotos und Scans per Texterkennung lesen und gegliedert als Word-Dokument ausgeben.', render: renderImg };

  function addImages(files) {
    for (const f of files) imgState.items.push({ id: imgState.nextId++, file: f, url: URL.createObjectURL(f) });
    renderImg();
  }

  function renderImg() {
    A.dropUrls();
    const s = imgState, v = A.view;
    const accept = 'image/png,image/jpeg,image/webp,image/bmp,image/gif';
    const bind = () => A.bindDrop($('#drop'), addImages, isImage, 'Bitte Bilder ablegen (PNG, JPG, WebP, BMP, GIF).');
    if (!s.items.length) {
      v.innerHTML = A.head(IMG_TOOL) + A.dropzone('drop', { multiple: true, label: 'Bilder auswählen', hint: 'PNG, JPG, WebP · oder hierher ziehen', accept }) +
        '<p class="fineprint">Mehrere Bilder ergeben ein Dokument in der gewählten Reihenfolge. Am besten gelingen gerade, gut ausgeleuchtete Aufnahmen. Handschrift wird nicht zuverlässig erkannt.</p>';
      bind();
      return;
    }
    v.innerHTML = A.head(IMG_TOOL) + `
      <ol class="imglist">${s.items.map((it, i) => `<li class="imglist__item" data-id="${it.id}">
        <img src="${it.url}" alt="" loading="lazy">
        <span class="imglist__no num">${i + 1}</span>
        <span class="imglist__name">${esc(it.file.name)}</span>
        <span class="imglist__meta num">${fmtSize(it.file.size)}</span>
        <span class="stack__tools">
          <button class="btn btn--bare" type="button" data-move="-1" aria-label="${esc(it.file.name)} nach oben"${i === 0 ? ' disabled' : ''}>↑</button>
          <button class="btn btn--bare" type="button" data-move="1" aria-label="${esc(it.file.name)} nach unten"${i === s.items.length - 1 ? ' disabled' : ''}>↓</button>
          <button class="btn btn--bare" type="button" data-remove aria-label="${esc(it.file.name)} entfernen">Entfernen</button>
        </span></li>`).join('')}</ol>
      ${A.dropzone('drop', { multiple: true, label: 'Weitere Bilder hinzufügen', accept })}
      ${langOptions('lang', s.lang, 'Sprache des Textes')}
      ${s.items.length > 1 ? `<div class="checks">${breakOption(s.breaks, 'Jedes Bild auf einer neuen Seite beginnen')}</div>` : ''}
      <div class="actions"><button class="btn" type="button" id="go">Text erkennen</button><p class="status" id="status" role="status" aria-live="polite"></p></div>
      <div id="result"></div>`;
    bind();
    $$('.imglist__item').forEach((li) => {
      const id = +li.dataset.id;
      const idx = () => s.items.findIndex((x) => x.id === id);
      $$('[data-move]', li).forEach((b) => b.addEventListener('click', () => {
        const i = idx(), j = i + +b.dataset.move;
        [s.items[i], s.items[j]] = [s.items[j], s.items[i]];
        renderImg();
        $(`.imglist__item[data-id="${id}"] [data-move="${b.dataset.move}"]`)?.focus();
      }));
      $('[data-remove]', li).addEventListener('click', () => {
        const [gone] = s.items.splice(idx(), 1);
        URL.revokeObjectURL(gone.url);
        renderImg();
      });
    });
    $$('input[name="lang"]').forEach((r) => r.addEventListener('change', () => { s.lang = r.value; }));
    $('#breaks')?.addEventListener('change', (e) => { s.breaks = e.target.checked; });
    $('#go').addEventListener('click', async (e) => {
      const status = $('#status'), result = $('#result');
      result.innerHTML = '';
      A.dropUrls();
      try {
        await A.busy(e.currentTarget, status, async (progress) => {
          const files = s.items.map((i) => i.file);
          const r = await T.imagesToBlocks(files, { langs: LANGS[s.lang][1], pageBreaks: s.breaks, onProgress: progress });
          progress('Word-Dokument wird geschrieben');
          const name = (files.length === 1 ? baseName(files[0].name.replace(IMAGE_EXT, '')) : 'texterkennung') + '.docx';
          const conf = Math.round(r.confidence);
          await showResult(result, r.blocks, {
            title: name.replace(/\.docx$/, ''), fileName: name,
            rows: [['Bilder', String(files.length)], ['Erkennungssicherheit', conf + ' %']],
            note: conf < 70 ? 'Die Texterkennung war unsicher. Eine schärfere oder geradere Aufnahme verbessert das Ergebnis.' : '',
          });
          status.textContent = '';
        });
      } catch (err) { A.showError(status, err); }
    });
  }

  A.register('tools', PDF_TOOL);
  A.register('tools', IMG_TOOL);
})();

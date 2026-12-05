/* EA.editor – kleiner Rich-Text-Editor (contenteditable) mit Platzhalter-Einfügen und HTML-Ansicht */
(function (EA) {
  'use strict';
  const U = EA.util;
  const icon = EA.ui.icon;

  const BTN = [
    { cmd: 'bold', label: '<b>F</b>', title: 'Fett (Strg+B)' },
    { cmd: 'italic', label: '<i>K</i>', title: 'Kursiv (Strg+I)' },
    { cmd: 'underline', label: '<u>U</u>', title: 'Unterstrichen (Strg+U)' },
    { sep: true },
    { cmd: 'insertUnorderedList', label: '•&thinsp;≡', title: 'Aufzählung' },
    { cmd: 'insertOrderedList', label: '1.&thinsp;≡', title: 'Nummerierung' },
    { cmd: 'createLink', label: icon('link'), title: 'Link einfügen' },
    { cmd: 'removeFormat', label: 'T<sub>x</sub>', title: 'Formatierung entfernen' },
  ];

  /**
   * opts: { html, onChange(html), placeholders: bool|array, minHeight, label }
   */
  function create(host, opts) {
    opts = opts || {};
    const phList = opts.placeholders === false ? [] : (Array.isArray(opts.placeholders) ? opts.placeholders : EA.ph.CATALOG.map((c) => c.key));
    host.classList.add('rte');
    host.innerHTML = `
      <div class="rte-bar" role="toolbar" aria-label="Formatierung">
        ${BTN.map((b) => b.sep ? '<span class="rte-sep"></span>' : `<button type="button" class="rte-btn" data-cmd="${b.cmd}" title="${b.title}" aria-label="${b.title}">${b.label}</button>`).join('')}
        ${phList.length ? `<span class="rte-sep"></span><select class="rte-ph" aria-label="Platzhalter einfügen"><option value="">{{ }} Platzhalter einfügen …</option>${phList.map((k) => `<option value="${k}">{{${k}}}</option>`).join('')}</select>` : ''}
        <span class="rte-grow"></span>
        <button type="button" class="rte-btn rte-src" data-src title="HTML-Quelltext anzeigen" aria-pressed="false">&lt;/&gt;</button>
      </div>
      <div class="rte-area" contenteditable="true" role="textbox" aria-multiline="true" ${opts.label ? `aria-label="${U.escapeHtml(opts.label)}"` : ''} style="min-height:${opts.minHeight || 180}px"></div>
      <textarea class="textarea mono rte-code" hidden spellcheck="false" style="min-height:${opts.minHeight || 180}px"></textarea>`;
    const area = host.querySelector('.rte-area');
    const code = host.querySelector('.rte-code');
    const srcBtn = host.querySelector('[data-src]');
    area.innerHTML = U.sanitizeHtml(opts.html || '');
    let savedRange = null;
    let srcMode = false;

    const changed = () => { if (opts.onChange) opts.onChange(api.getHtml()); };
    const saveRange = () => {
      const sel = window.getSelection();
      if (sel.rangeCount && area.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
    };
    const restoreRange = () => {
      area.focus();
      if (savedRange) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange); }
    };

    host.querySelectorAll('.rte-btn[data-cmd]').forEach((b) => {
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => {
        if (srcMode) return;
        const cmd = b.dataset.cmd;
        if (cmd === 'createLink') {
          saveRange();
          const url = window.prompt('Adresse des Links (https://…, mailto:…):', 'https://');
          restoreRange();
          if (url && /^(https?:|mailto:|tel:|\{\{)/i.test(url.trim())) document.execCommand('createLink', false, url.trim());
        } else {
          document.execCommand(cmd, false, null);
        }
        changed();
      });
    });

    const phSel = host.querySelector('.rte-ph');
    if (phSel) {
      phSel.addEventListener('mousedown', saveRange);
      phSel.addEventListener('focus', saveRange);
      phSel.addEventListener('change', () => {
        const k = phSel.value;
        phSel.value = '';
        if (!k) return;
        api.insertText(`{{${k}}}`);
      });
    }

    area.addEventListener('input', changed);
    area.addEventListener('keyup', saveRange);
    area.addEventListener('mouseup', saveRange);
    area.addEventListener('blur', saveRange);
    area.addEventListener('paste', (e) => {
      const cd = e.clipboardData;
      if (!cd) return;
      e.preventDefault();
      const html = cd.getData('text/html');
      if (html) document.execCommand('insertHTML', false, U.sanitizeHtml(html.replace(/<!--[\s\S]*?-->/g, '')));
      else document.execCommand('insertText', false, cd.getData('text/plain'));
      changed();
    });

    srcBtn.addEventListener('click', () => {
      srcMode = !srcMode;
      srcBtn.setAttribute('aria-pressed', String(srcMode));
      if (srcMode) { code.value = area.innerHTML; area.hidden = true; code.hidden = false; code.focus(); }
      else { area.innerHTML = U.sanitizeHtml(code.value); code.hidden = true; area.hidden = false; changed(); }
      host.querySelectorAll('.rte-btn[data-cmd], .rte-ph').forEach((b) => { b.disabled = srcMode; });
    });
    code.addEventListener('input', () => { if (opts.onChange) opts.onChange(U.sanitizeHtml(code.value)); });

    const api = {
      el: area,
      getHtml() { return U.sanitizeHtml(srcMode ? code.value : area.innerHTML); },
      setHtml(h) { area.innerHTML = U.sanitizeHtml(h || ''); code.value = area.innerHTML; },
      insertText(text) {
        if (srcMode) {
          const s = code.selectionStart, e = code.selectionEnd;
          code.value = code.value.slice(0, s) + text + code.value.slice(e);
          code.selectionStart = code.selectionEnd = s + text.length;
          code.dispatchEvent(new Event('input'));
          return;
        }
        restoreRange();
        if (!savedRange) { const r = document.createRange(); r.selectNodeContents(area); r.collapse(false); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
        document.execCommand('insertText', false, text);
        saveRange();
        changed();
      },
      focus() { area.focus(); },
    };
    return api;
  }

  /** Platzhalter-Chips, die in ein Input/Textarea (am Cursor) einfügen */
  function chipBar(keys, target) {
    const wrap = document.createElement('div');
    wrap.className = 'ph-chips';
    wrap.innerHTML = keys.map((k) => `<button type="button" class="ph-chip" data-k="${k}">{{${k}}}</button>`).join('');
    wrap.addEventListener('mousedown', (e) => { if (e.target.closest('.ph-chip')) e.preventDefault(); });
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('.ph-chip');
      if (!b) return;
      const el = typeof target === 'function' ? target() : target;
      if (!el) return;
      const t = `{{${b.dataset.k}}}`;
      const s = el.selectionStart != null ? el.selectionStart : el.value.length;
      const en = el.selectionEnd != null ? el.selectionEnd : el.value.length;
      el.value = el.value.slice(0, s) + t + el.value.slice(en);
      el.focus();
      el.selectionStart = el.selectionEnd = s + t.length;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    return wrap;
  }

  EA.editor = { create, chipBar };
})(window.EA = window.EA || {});

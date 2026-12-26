/*
 * Zerlegt erkannten Text in einzelne Bausteine.
 *
 * splitOcr(page)        – nutzt die Layout-Daten von Tesseract (Wörter mit Koordinaten).
 *                         Erkennt Spalten und Kästen, große Abstände und Nummerierungen.
 * splitText(text)       – für eingefügten Text: trennt an Leerzeilen und Nummerierungen.
 * suggestCategory(...)  – schlägt anhand vorhandener Einträge eine Kategorie vor.
 *
 * Läuft im Renderer (als globales `Splitter`) und unter Node (für die Tests).
 */
(function (root) {
  'use strict';

  // „1.“, „1)“, „(1)“, „#1“, „Prompt 1:“, „Nr. 1“, Aufzählungszeichen
  const MARKER = /^\s*(?:(?:prompt|vorlage|beispiel|nr\.?|no\.?|#)\s*\d{1,3}\s*[:.)\-–]?|\(?\d{1,3}\s*[.)]|[•●▪◦\-–*]\s)\s*/i;

  function median(values) {
    if (!values.length) return 0;
    const s = [...values].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function clean(text) {
    return String(text || '')
      .replace(/[ \t]+/g, ' ')
      .replace(/[“”„]/g, '"')
      .replace(/ {2,}/g, ' ')
      .trim();
  }

  /** Fügt Zeilen eines Absatzes zusammen und behandelt Silbentrennung. */
  function joinLines(lines) {
    let out = '';
    for (let i = 0; i < lines.length; i++) {
      const line = clean(lines[i]);
      if (!line) continue;
      if (!out) { out = line; continue; }
      const prevEndsHyphen = /[A-Za-zÄÖÜäöüß]-$/.test(out);
      const keepBreak = MARKER.test(line) || /[:;]$/.test(out);
      if (prevEndsHyphen && /^[a-zäöüß]/.test(line)) {
        out = out.slice(0, -1) + line; // Silbentrennung: „Termin-\nanfrage“
      } else if (prevEndsHyphen) {
        out = out + line; // Bindestrich-Wort: „E-\nMail“
      } else {
        out += (keepBreak ? '\n' : ' ') + line;
      }
    }
    return out;
  }

  function stripMarker(text) {
    return text.replace(MARKER, '').trim();
  }

  function shortTitle(text, maxWords = 7) {
    const firstLine = stripMarker(text.split('\n')[0]).replace(/[:.]+$/, '');
    const words = firstLine.split(/\s+/).filter(Boolean);
    const t = words.slice(0, maxWords).join(' ');
    return words.length > maxWords ? t + ' …' : t;
  }

  /**
   * Macht aus einer Gruppe von Zeilen einen Baustein.
   * Ist die erste Zeile kurz und nummeriert (oder endet mit „:“), wird sie zum Titel.
   */
  function toChunk(lines) {
    const texts = lines.map(clean).filter(Boolean);
    if (!texts.length) return null;
    let title = '';
    let bodyLines = texts;
    const first = texts[0];
    const firstWords = stripMarker(first).split(/\s+/).length;
    const looksLikeHeading = texts.length > 1 && firstWords <= 8 &&
      (MARKER.test(first) || (/:$/.test(first) && !/^[•●▪◦\-–*]\s/.test(texts[1]))) && !/[.!?]$/.test(first);
    if (looksLikeHeading) {
      title = stripMarker(first).replace(/:$/, '').trim();
      bodyLines = texts.slice(1);
    }
    let text = joinLines(bodyLines);
    if (!title) {
      text = stripMarker(text) || text;
      title = shortTitle(text);
    }
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const lonelyLine = !looksLikeHeading && texts.length === 1 && wordCount < 8 && !/[.!?:)"]$/.test(text);
    return {
      title,
      text,
      // Sehr kurze Stücke sind meist Überschriften oder Bildrauschen: nicht vorausgewählt.
      selected: wordCount >= 5 && !lonelyLine,
    };
  }

  /** Zerlegt eine Tesseract-Zeile an großen Wortabständen in Segmente (Spalten). */
  function lineSegments(line) {
    const words = (line.words || []).filter((w) => clean(w.text) && w.confidence > 20);
    if (!words.length) return [];
    const h = Math.max(1, line.bbox.y1 - line.bbox.y0);
    const segs = [];
    let cur = null;
    for (const w of words) {
      if (cur && w.bbox.x0 - cur.x1 > Math.max(2.2 * h, 30)) {
        segs.push(cur);
        cur = null;
      }
      if (!cur) {
        cur = { x0: w.bbox.x0, x1: w.bbox.x1, y0: w.bbox.y0, y1: w.bbox.y1, words: [] };
      }
      cur.words.push(clean(w.text));
      cur.x1 = Math.max(cur.x1, w.bbox.x1);
      cur.y0 = Math.min(cur.y0, w.bbox.y0);
      cur.y1 = Math.max(cur.y1, w.bbox.y1);
    }
    segs.push(cur);
    return segs.map((s) => ({ ...s, text: s.words.join(' '), h }));
  }

  function overlapX(a, b) {
    const o = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
    return o / Math.max(1, Math.min(a.x1 - a.x0, b.x1 - b.x0));
  }

  /**
   * @param page Tesseract-Ergebnis (`data` mit `blocks`) oder direkt ein Array von Blöcken
   * @returns {{title:string,text:string,selected:boolean}[]}
   */
  function splitOcr(page) {
    const blocks = Array.isArray(page) ? page : (page && page.blocks) || [];
    const segs = [];
    for (const b of blocks) {
      for (const p of b.paragraphs || []) {
        for (const l of p.lines || []) segs.push(...lineSegments(l));
      }
    }
    if (!segs.length) {
      return page && page.text ? splitText(page.text) : [];
    }
    const lineH = median(segs.map((s) => s.h));
    const maxGap = Math.max(4, 0.8 * lineH);

    // Reihenfolge: von oben nach unten, bei gleicher Höhe von links nach rechts.
    segs.sort((a, b) => (Math.abs(a.y0 - b.y0) < lineH / 2 ? a.x0 - b.x0 : a.y0 - b.y0));

    const groups = [];
    for (const s of segs) {
      const isMarker = MARKER.test(s.text);
      let target = null;
      if (!isMarker) {
        // Passende Gruppe: liegt direkt darüber, gleiche Spalte, kleiner Abstand.
        let best = Infinity;
        for (const g of groups) {
          const last = g[g.length - 1];
          const gap = s.y0 - last.y1;
          if (gap < -lineH / 2 || gap > maxGap) continue;
          if (overlapX(s, last) < 0.3 && Math.abs(s.x0 - last.x0) > lineH * 1.5) continue;
          if (Math.abs(s.x0 - last.x0) > lineH * 3 && overlapX(s, last) < 0.6) continue;
          if (gap < best) { best = gap; target = g; }
        }
      }
      if (target) target.push(s);
      else groups.push([s]);
    }

    // Eine Nummer-Überschrift ohne Text wird mit dem direkt folgenden Absatz derselben Spalte verbunden
    // (passiert, wenn der Abstand Überschrift → Text etwas größer ist).
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (g.length !== 1 || !MARKER.test(g[0].text) || g[0].text.split(/\s+/).length > 8) continue;
      const head = g[0];
      const nextIdx = groups.findIndex((o, j) => j !== i && !MARKER.test(o[0].text) &&
        o[0].y0 > head.y1 && o[0].y0 - head.y1 < 2.2 * lineH && overlapX(o[0], head) > 0.3);
      if (nextIdx >= 0) {
        g.push(...groups[nextIdx]);
        groups.splice(nextIdx, 1);
        if (nextIdx < i) i--;
      }
    }

    return groups.map((g) => toChunk(g.map((s) => s.text))).filter(Boolean);
  }

  /** Zerlegt reinen Text (z. B. eingefügt) in Bausteine. */
  function splitText(text) {
    const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    const groups = [];
    let cur = [];
    const flush = () => { if (cur.length) groups.push(cur); cur = []; };
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { flush(); continue; }
      if (/^(?:-{3,}|_{3,}|={3,}|\*{3,})$/.test(line)) { flush(); continue; }
      // Eine nummerierte Zeile beginnt einen neuen Baustein – außer es ist eine Aufzählung
      // innerhalb eines Bausteins (Spiegelstriche nach einer Zeile mit Doppelpunkt).
      const numbered = MARKER.test(line) && !/^[•●▪◦\-–*]\s/.test(line);
      const prev = cur[cur.length - 1] || '';
      if (numbered && cur.length && !/:$/.test(prev)) flush();
      cur.push(line);
    }
    flush();
    return groups.map(toChunk).filter(Boolean);
  }

  const STOP = new Set(('der die das und oder ein eine einen einem einer eines ist sind mit für von zu im in am an auf aus bei '
    + 'den dem des nicht als auch wie was wer es er sie wir ihr du ich mir mich dir dich sich so nur noch '
    + 'the a an and or of to in on for with is are be this that it as at by from your you my me').split(' '));

  function tokens(text) {
    return String(text || '').toLowerCase()
      .split(/[^a-z0-9äöüß]+/)
      .filter((w) => w.length > 2 && !STOP.has(w));
  }

  /**
   * Schlägt eine Kategorie vor: vergleicht die Wörter des Textes mit dem Kategorienamen
   * und mit den Texten der vorhandenen Einträge der Kategorie.
   * @returns {string|null} Kategorie-ID oder null
   */
  function suggestCategory(text, entries, categories) {
    const words = tokens(text);
    if (!words.length || !categories.length) return null;
    const scores = new Map();
    for (const c of categories) {
      const vocab = new Map();
      const add = (t, weight) => {
        for (const w of new Set(tokens(t))) vocab.set(w, (vocab.get(w) || 0) + weight);
      };
      add(c.name, 4);
      const own = entries.filter((e) => e.categoryId === c.id);
      for (const e of own) add(`${e.title} ${e.text} ${(e.tags || []).join(' ')}`, 1 / Math.sqrt(own.length));
      let score = 0;
      for (const w of new Set(words)) {
        if (vocab.has(w)) score += vocab.get(w);
        else for (const [v, s] of vocab) if (v.length > 4 && (w.startsWith(v) || v.startsWith(w))) { score += s / 2; break; }
      }
      scores.set(c.id, score);
    }
    let bestId = null;
    let best = 0.99;
    for (const [id, s] of scores) if (s > best) { best = s; bestId = id; }
    return bestId;
  }

  const api = { splitOcr, splitText, suggestCategory, shortTitle, joinLines };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Splitter = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

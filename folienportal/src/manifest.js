// manifest.json in the library root lists every published version.
// { schema: 1, versions: [{ version, publishedAt, publishedBy:{name,email}, note, fileName,
//   pptxSize, pdfSize, slides:[{no, title, hidden, page}] }] }

export const FILE_NAMES = { manifest: 'manifest.json', pptx: 'Praesentation.pptx', pdf: 'Praesentation.pdf' };

export const emptyManifest = () => ({ schema: 1, versions: [] });
export const versionFolder = (n) => `v${n}`;
export const nextVersion = (m) => m.versions.reduce((max, v) => Math.max(max, v.version), 0) + 1;
export const latest = (m) => m.versions.reduce((a, v) => (!a || v.version > a.version ? v : a), null);

/**
 * Pairs slides with PDF pages. PowerPoint leaves hidden slides out of a PDF export by default,
 * so the PDF has either all slides or only the visible ones.
 * @returns {{slides: object[], warning: string|null, ok: boolean}}
 */
export function mapPages(slides, pageCount) {
  const visible = slides.filter((s) => !s.hidden);
  let next = 1;
  if (pageCount === slides.length) {
    return { ok: true, warning: null, slides: slides.map((s) => ({ ...s, page: s.no })) };
  }
  if (pageCount === visible.length) {
    return {
      ok: true,
      warning: visible.length < slides.length ? `${slides.length - visible.length} ausgeblendete Folie(n) sind nicht im PDF und erscheinen nicht in der Ansicht.` : null,
      slides: slides.map((s) => ({ ...s, page: s.hidden ? null : next++ })),
    };
  }
  return {
    ok: false,
    warning: `Die PowerPoint hat ${slides.length} Folien (${visible.length} sichtbar), das PDF aber ${pageCount} Seiten. Bitte das PDF aus genau dieser PowerPoint exportieren.`,
    slides: slides.map((s) => ({ ...s, page: null })),
  };
}

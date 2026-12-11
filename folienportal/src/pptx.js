// Reads a .pptx (JSZip instance) and builds a copy that contains only chosen slides.
// Runs in the browser and in Node (tests), so it uses string handling instead of DOMParser.

const REL_SLIDE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide';

const decode = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&amp;/g, '&');

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const attr = (tag, name) => {
  const m = tag.match(new RegExp('\\s' + escapeRe(name) + '="([^"]*)"'));
  return m ? decode(m[1]) : null;
};

const dirOf = (part) => part.slice(0, part.lastIndexOf('/') + 1);
const relsOf = (part) => dirOf(part) + '_rels/' + part.slice(part.lastIndexOf('/') + 1) + '.rels';
const ownerOfRels = (relsPath) => relsPath.replace(/_rels\/([^/]+)\.rels$/, '$1');

/** Resolves a relationship target against the folder of the part that owns it. */
export function resolveTarget(ownerPart, target) {
  const base = target.startsWith('/') ? [] : dirOf(ownerPart).split('/').filter(Boolean);
  for (const seg of target.replace(/^\//, '').split('/')) {
    if (seg === '..') base.pop();
    else if (seg && seg !== '.') base.push(seg);
  }
  return base.join('/');
}

/** Parses a .rels file into [{id, type, target, external, tag}] */
export function parseRels(xml) {
  const out = [];
  for (const m of xml.matchAll(/<Relationship\b[^>]*?\/?>/g)) {
    out.push({
      tag: m[0],
      id: attr(m[0], 'Id'),
      type: attr(m[0], 'Type'),
      target: attr(m[0], 'Target'),
      external: attr(m[0], 'TargetMode') === 'External',
    });
  }
  return out;
}

async function readRels(zip, part) {
  const f = zip.file(relsOf(part));
  return f ? parseRels(await f.async('string')) : [];
}

/** Text of the title placeholder, or the first text on the slide. */
export function slideTitle(xml) {
  const texts = (block) => [...block.matchAll(/<a:t>([^<]*)<\/a:t>|<a:t\s[^>]*>([^<]*)<\/a:t>/g)]
    .map((m) => decode(m[1] ?? m[2] ?? '')).join('').replace(/\s+/g, ' ').trim();
  for (const m of xml.matchAll(/<p:sp>[\s\S]*?<\/p:sp>/g)) {
    if (/<p:ph\b[^>]*type="(title|ctrTitle)"/.test(m[0])) {
      const t = texts(m[0]);
      if (t) return t;
    }
  }
  for (const m of xml.matchAll(/<p:sp>[\s\S]*?<\/p:sp>/g)) {
    const t = texts(m[0]);
    if (t) return t;
  }
  return '';
}

/**
 * Lists the slides in presentation order.
 * @returns {Promise<{slides: {no:number, id:string, rid:string, part:string, hidden:boolean, title:string}[], size:{cx:number, cy:number}|null}>}
 */
export async function readDeck(zip) {
  const presFile = zip.file('ppt/presentation.xml');
  if (!presFile) throw new Error('Das ist keine PowerPoint-Datei (ppt/presentation.xml fehlt).');
  const pres = await presFile.async('string');
  const rels = await readRels(zip, 'ppt/presentation.xml');
  const byId = new Map(rels.map((r) => [r.id, r]));
  const slides = [];
  const list = pres.match(/<p:sldIdLst>([\s\S]*?)<\/p:sldIdLst>/);
  for (const m of (list ? list[1] : '').matchAll(/<p:sldId\b[^>]*\/?>/g)) {
    const rid = attr(m[0], 'r:id');
    const rel = byId.get(rid);
    if (!rel) continue;
    const part = resolveTarget('ppt/presentation.xml', rel.target);
    const xml = await zip.file(part)?.async('string');
    if (xml == null) continue;
    const sld = xml.match(/<p:sld\b[^>]*>/);
    slides.push({
      no: slides.length + 1,
      id: attr(m[0], 'id'),
      rid,
      part,
      hidden: !!sld && attr(sld[0], 'show') === '0',
      title: slideTitle(xml),
    });
  }
  const sz = pres.match(/<p:sldSz\b[^>]*>/);
  const size = sz ? { cx: Number(attr(sz[0], 'cx')), cy: Number(attr(sz[0], 'cy')) } : null;
  return { slides, size };
}

/** Removes every element in xml that points to one of the relationship ids. */
function stripRidRefs(xml, ids) {
  for (const id of ids) {
    const q = escapeRe(id);
    // element with content: <x:tag ... r:id="X" ...> ... </x:tag>
    xml = xml.replace(new RegExp(`<([\\w]+:[\\w]+)\\b[^>]*?\\sr:id="${q}"[^>]*?(?<!/)>[\\s\\S]*?</\\1>`, 'g'), '');
    // self-closing: <x:tag ... r:id="X" .../>
    xml = xml.replace(new RegExp(`<[\\w]+:[\\w]+\\b[^>]*?\\sr:id="${q}"[^>]*?/>`, 'g'), '');
  }
  return xml;
}

/**
 * Turns the zip into a presentation with only the given slides (by part name), in original order.
 * Cleans relationships, sections, custom shows, unreachable parts and content types.
 */
export async function keepSlides(zip, keepParts) {
  const keep = new Set(keepParts);
  const { slides } = await readDeck(zip);
  const removed = new Set(slides.filter((s) => !keep.has(s.part)).map((s) => s.part));
  if (removed.size === slides.length) throw new Error('Mindestens eine Folie auswählen.');
  const keptIds = new Set(slides.filter((s) => keep.has(s.part)).map((s) => s.id));

  // 1. Drop every relationship that points to a removed slide, and the XML that used it.
  for (const relsPath of Object.keys(zip.files).filter((p) => p.endsWith('.rels'))) {
    const owner = ownerOfRels(relsPath);
    if (removed.has(owner)) continue;
    let relsXml = await zip.file(relsPath).async('string');
    const dead = parseRels(relsXml).filter((r) => !r.external && r.type === REL_SLIDE
      && removed.has(resolveTarget(owner, r.target)));
    if (!dead.length) continue;
    for (const r of dead) relsXml = relsXml.replace(r.tag, '');
    zip.file(relsPath, relsXml);
    const ownerFile = zip.file(owner);
    if (ownerFile) zip.file(owner, stripRidRefs(await ownerFile.async('string'), dead.map((r) => r.id)));
  }

  // 2. presentation.xml: sections and empty custom shows.
  let pres = await zip.file('ppt/presentation.xml').async('string');
  pres = pres.replace(/<p14:sldIdLst>([\s\S]*?)<\/p14:sldIdLst>/g, (all, inner) => {
    const kept = [...inner.matchAll(/<p14:sldId\b[^>]*\/>/g)].filter((m) => keptIds.has(attr(m[0], 'id')));
    return `<p14:sldIdLst>${kept.map((m) => m[0]).join('')}</p14:sldIdLst>`;
  });
  pres = pres.replace(/<p14:section\b[^>]*>\s*<p14:sldIdLst><\/p14:sldIdLst>\s*(<p:extLst>[\s\S]*?<\/p:extLst>)?\s*<\/p14:section>/g, '');
  pres = pres.replace(/<p:custShow\b[^>]*>\s*<p:sldLst>\s*<\/p:sldLst>[\s\S]*?<\/p:custShow>/g, '');
  pres = pres.replace(/<p:custShowLst>\s*<\/p:custShowLst>/g, '');
  zip.file('ppt/presentation.xml', pres);

  // 3. Remove parts no longer reachable from the package root (slides, notes, comments, media ...).
  const reachable = new Set();
  const queue = ['']; // '' = package root, rels at _rels/.rels
  while (queue.length) {
    const part = queue.shift();
    const relsPath = part === '' ? '_rels/.rels' : relsOf(part);
    const f = zip.file(relsPath);
    if (!f) continue;
    for (const r of parseRels(await f.async('string'))) {
      if (r.external) continue;
      const target = resolveTarget(part === '' ? '' : part, r.target);
      if (!reachable.has(target)) { reachable.add(target); queue.push(target); }
    }
  }
  const gone = [];
  for (const p of Object.keys(zip.files)) {
    if (zip.files[p].dir || p === '[Content_Types].xml') continue;
    const owner = p.endsWith('.rels') ? ownerOfRels(p) : p;
    if (p === '_rels/.rels') continue;
    if (!reachable.has(owner)) { zip.remove(p); gone.push(p); }
  }

  // 4. Content types: drop overrides for removed parts.
  let ct = await zip.file('[Content_Types].xml').async('string');
  ct = ct.replace(/<Override\b[^>]*\/>/g, (tag) => (zip.file(attr(tag, 'PartName').replace(/^\//, '')) ? tag : ''));
  zip.file('[Content_Types].xml', ct);

  // 5. docProps/app.xml counters.
  const app = zip.file('docProps/app.xml');
  if (app) {
    const remaining = slides.filter((s) => keep.has(s.part));
    const notes = Object.keys(zip.files).filter((p) => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(p)).length;
    let x = await app.async('string');
    x = x.replace(/<Slides>\d+<\/Slides>/, `<Slides>${remaining.length}</Slides>`)
      .replace(/<Notes>\d+<\/Notes>/, `<Notes>${notes}</Notes>`)
      .replace(/<HiddenSlides>\d+<\/HiddenSlides>/, `<HiddenSlides>${remaining.filter((s) => s.hidden).length}</HiddenSlides>`);
    zip.file('docProps/app.xml', x);
  }
  return { kept: slides.length - removed.size, removedParts: gone.length };
}

/**
 * Parses "1-5, 12, 40-42" into slide numbers within 1..max. Returns {numbers, error}.
 */
export function parseRange(text, max) {
  const numbers = new Set();
  const src = String(text || '').trim();
  if (!src) return { numbers: [], error: null };
  for (const raw of src.split(/[,;\s]+/).filter(Boolean)) {
    const m = raw.match(/^(\d+)(?:[-–](\d+))?$/);
    if (!m) return { numbers: [], error: `„${raw}“ verstehe ich nicht. Beispiel: 1-5, 12, 40-42` };
    let a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
    if (a > b) [a, b] = [b, a];
    if (a < 1 || b > max) return { numbers: [], error: `Folien gibt es nur von 1 bis ${max}.` };
    for (let i = a; i <= b; i++) numbers.add(i);
  }
  return { numbers: [...numbers].sort((x, y) => x - y), error: null };
}

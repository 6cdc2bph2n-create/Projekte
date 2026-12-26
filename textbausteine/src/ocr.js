// Texterkennung mit tesseract.js. Läuft komplett lokal; die Sprachdaten (Deutsch, Englisch)
// kommen aus den npm-Paketen @tesseract.js-data/* und werden beim ersten Start in einen
// Ordner kopiert, den der Tesseract-Worker lesen kann.
const fs = require('fs');
const path = require('path');
const Tesseract = require('tesseract.js');

const LANGS = ['deu', 'eng'];

let workerPromise = null;
let progressListener = null;

function unpacked(p) {
  // In der gepackten App liegen die Sprachdaten in app.asar.unpacked.
  return p.replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);
}

function prepareLangDir(dataDir) {
  const dir = path.join(dataDir, 'tessdata');
  fs.mkdirSync(dir, { recursive: true });
  for (const lang of LANGS) {
    const target = path.join(dir, `${lang}.traineddata.gz`);
    if (fs.existsSync(target)) continue;
    const pkg = require(`@tesseract.js-data/${lang}`);
    fs.copyFileSync(unpacked(path.join(pkg.langPath, `${lang}.traineddata.gz`)), target);
  }
  return dir;
}

function getWorker(dataDir) {
  if (!workerPromise) {
    const langPath = prepareLangDir(dataDir);
    workerPromise = Tesseract.createWorker(LANGS, Tesseract.OEM.LSTM_ONLY, {
      langPath,
      gzip: true,
      cacheMethod: 'none',
      logger: (m) => progressListener && progressListener(m),
    }).catch((err) => {
      workerPromise = null;
      throw err;
    });
  }
  return workerPromise;
}

/**
 * @param {Buffer|string} image PNG/JPEG als Buffer oder Data-URL
 * @param {string} dataDir Ordner für die Sprachdaten
 * @param {(m:{status:string,progress:number})=>void} [onProgress]
 */
async function recognize(image, dataDir, onProgress) {
  progressListener = onProgress || null;
  try {
    const worker = await getWorker(dataDir);
    const { data } = await worker.recognize(image, {}, { blocks: true, text: true });
    // Nur die Teile zurückgeben, die der Renderer braucht – das volle Objekt ist sehr groß.
    const blocks = (data.blocks || []).map((b) => ({
      paragraphs: b.paragraphs.map((p) => ({
        lines: p.lines.map((l) => ({
          bbox: l.bbox,
          text: l.text,
          words: l.words.map((w) => ({ text: w.text, bbox: w.bbox, confidence: w.confidence })),
        })),
      })),
    }));
    return { text: data.text, confidence: data.confidence, blocks };
  } finally {
    progressListener = null;
  }
}

async function shutdown() {
  if (!workerPromise) return;
  try {
    const w = await workerPromise;
    await w.terminate();
  } catch { /* egal beim Beenden */ }
  workerPromise = null;
}

module.exports = { recognize, shutdown };

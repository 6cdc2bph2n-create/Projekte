// Speichert alle Bausteine in einer JSON-Datei im Benutzerordner der App.
const fs = require('fs');
const path = require('path');

const DEFAULT_DATA = () => {
  const now = new Date().toISOString();
  const cat = (id, name, color) => ({ id, name, color });
  const entry = (id, title, categoryId, tags, text) => ({
    id, title, categoryId, tags, text,
    favorite: false, uses: 0, lastUsed: null, created: now, updated: now, source: 'beispiel',
  });
  return {
    version: 1,
    categories: [
      cat('c-mail', 'E-Mail', '#2f6f8f'),
      cat('c-prompt', 'KI-Prompts', '#7a4fa3'),
      cat('c-vertrieb', 'Vertrieb', '#b5562b'),
    ],
    entries: [
      entry('e-1', 'Terminbestätigung', 'c-mail', ['termin'],
        'Guten Tag {{Name}},\n\nvielen Dank für Ihre Rückmeldung. Hiermit bestätige ich unseren Termin am {{Datum}} um {{Uhrzeit}} Uhr.\n\nMit freundlichen Grüßen'),
      entry('e-2', 'Text zusammenfassen', 'c-prompt', ['zusammenfassung'],
        'Fasse den folgenden Text in fünf Stichpunkten zusammen. Nenne Zahlen, Termine und Verantwortliche ausdrücklich.\n\nText:\n'),
      entry('e-3', 'Rückruf nach Angebot', 'c-vertrieb', ['angebot', 'telefon'],
        'Hallo {{Name}}, ich rufe wegen unseres Angebots vom {{Datum}} an. Haben Sie schon Gelegenheit gehabt, es sich anzusehen?'),
    ],
  };
};

class Store {
  constructor(dir) {
    this.file = path.join(dir, 'textbausteine.json');
    fs.mkdirSync(dir, { recursive: true });
  }

  load() {
    try {
      const data = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      if (!Array.isArray(data.entries) || !Array.isArray(data.categories)) throw new Error('ungültig');
      return data;
    } catch (err) {
      if (err.code !== 'ENOENT' && fs.existsSync(this.file)) {
        // Kaputte Datei nicht überschreiben, sondern beiseitelegen.
        fs.copyFileSync(this.file, `${this.file}.defekt-${Date.now()}`);
      }
      const data = DEFAULT_DATA();
      this.save(data);
      return data;
    }
  }

  save(data) {
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    if (fs.existsSync(this.file)) fs.copyFileSync(this.file, `${this.file}.bak`);
    fs.renameSync(tmp, this.file);
  }
}

module.exports = { Store, DEFAULT_DATA };

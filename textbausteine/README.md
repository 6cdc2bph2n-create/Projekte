# Textbausteine

Eine Desktop-App für Texte und Prompts, die du oft brauchst. Du legst sie in Kategorien ab, findest sie über die Suche und kopierst sie mit einem Klick in die Zwischenablage. Aus Bildern und Screenshots erkennt die App den Text und teilt ihn in einzelne Prompts auf.

Die App läuft unter Windows, macOS und Linux. Die Texterkennung läuft lokal auf deinem Rechner, ohne Internet und ohne Konto. Sie kann Deutsch und Englisch.

## Starten

Du brauchst [Node.js](https://nodejs.org) ab Version 20.

```bash
cd textbausteine
npm install
npm start
```

### Als Programm installieren

```bash
npm run dist:win     # Windows: Installer und portable .exe in dist/
npm run dist:mac     # macOS: .dmg (nur auf einem Mac)
npm run dist:linux   # Linux: AppImage
```

## Benutzen

| Aktion | So geht's |
| --- | --- |
| Kopieren | Auf einen Baustein klicken. Oder suchen, mit den Pfeiltasten wählen und Enter drücken. |
| Suchen | Einfach lostippen oder Strg+F. Gesucht wird in Titel, Text, Schlagwörtern und Kategorie. Alle Wörter müssen vorkommen. |
| Neuer Baustein | Strg+N |
| Bearbeiten | Doppelklick auf den Baustein oder Strg+E |
| Löschen | Papierkorb-Symbol oder Entf. Ein Klick auf „Rückgängig“ holt ihn zurück. |
| Kategorie wechseln | Baustein auf eine Kategorie in der Seitenleiste ziehen |
| Kategorie umbenennen oder löschen | „⋯“ neben der Kategorie. Beim Löschen bleiben die Bausteine erhalten. |
| Fenster holen | Strg+Umschalt+Leertaste, aus jedem Programm heraus |

### Platzhalter

Schreib `{{Name}}`, `{{Datum}}` oder einen anderen Namen in doppelte geschweifte Klammern. Beim Kopieren fragt die App die Werte ab und setzt sie ein. Die zuletzt eingegebenen Werte sind vorausgefüllt.

### Text aus Bildern

Es gibt drei Wege, ein Bild einzulesen:

- „Aus Bild erkennen“ (Strg+I) und eine oder mehrere Dateien wählen
- Bilder ins Fenster ziehen
- Screenshot machen und mit Strg+V ins Fenster einfügen

Die App erkennt den Text und teilt ihn in einzelne Bausteine. Sie trennt an Nummerierungen wie „1.“, „2)“ oder „Prompt 3:“, an größeren Abständen und an Spalten oder Kästen, die nebeneinander stehen. Eine kurze Zeile über einem Text, etwa „1. Kurz und klar“, wird zum Titel.

Danach zeigt ein Prüffenster alle gefundenen Abschnitte. Dort kannst du:

- Abschnitte an- und abwählen. Überschriften des Bildes und Texte, die du schon gespeichert hast, sind abgewählt.
- Titel, Text, Kategorie und Schlagwörter korrigieren
- zwei Abschnitte verbinden („↑ Mit oberem verbinden“) oder einen an der Cursorposition teilen
- allen Abschnitten auf einmal eine Kategorie geben
- weitere Bilder dazunehmen

Die App schlägt eine Kategorie vor, wenn ein Abschnitt Wörter mit dem Kategorienamen oder mit Bausteinen gemeinsam hat, die schon in der Kategorie liegen. Je mehr Bausteine du einsortiert hast, desto besser passen die Vorschläge.

Dunkle Screenshots (Dark Mode) und kleine Bilder bereitet die App vor der Erkennung auf.

### Text aufteilen

Hast du mehrere Prompts als Text, etwa aus einem Dokument, dann füge sie mit „Text aufteilen“ ein oder drück Strg+V im Fenster. Sie landen im selben Prüffenster wie die Bilder.

## Designs

Unten in der Seitenleiste wählst du unter „Design“ zwischen drei Gestaltungen. Die App merkt sich die Wahl. `designs/vergleich.png` zeigt alle drei nebeneinander.

| Design | Gestaltung |
| --- | --- |
| **Karteikasten** (Standard) | Warmes Papier und dunkelgrüne Seitenleiste wie ein Registerkasten. Bausteine sind linierte Karteikarten im Raster, oben eine Kante in der Farbe der Kategorie. Überschriften in Serifenschrift, Rostrot als Akzent |
| **Nacht** | Dunkel und dicht wie eine Befehlspalette: große Suche, Bausteine als schmale Zeilen mit zwei Zeilen Vorschau, Gelbgrün als Akzent, Schlagwörter in Festbreitenschrift |
| **Hell** | Helles Papiergrau, Bausteine als Karten untereinander, Grün als Akzent |

## Daten

Alle Bausteine liegen in einer Datei `textbausteine.json` im Benutzerordner der App:

- Windows: `%APPDATA%\Textbausteine`
- macOS: `~/Library/Application Support/Textbausteine`
- Linux: `~/.config/Textbausteine`

Bei jedem Speichern bleibt der vorige Stand als `textbausteine.json.bak` daneben liegen. „Exportieren“ und „Importieren“ unten in der Seitenleiste sichern und übertragen die Daten als JSON. Beim Import überspringt die App Bausteine, die es schon gibt, und führt gleichnamige Kategorien zusammen.

## Entwicklung

```bash
npm test    # Aufteilen, Speichern und eine echte Texterkennung am Beispielbild
```

| Datei | Inhalt |
| --- | --- |
| `src/main.js` | Fenster, Zwischenablage, Dateidialoge, globales Tastenkürzel |
| `src/ocr.js` | Texterkennung mit tesseract.js |
| `src/store.js` | Speichern und Laden der JSON-Datei |
| `src/renderer/split.js` | Aufteilen in Bausteine und Kategorie-Vorschlag |
| `src/renderer/app.js` | Oberfläche |
| `src/renderer/themes.css` | Die Designs Karteikasten (Standard) und Nacht |

# Arbeitsplatz

Eine Browser-App mit Navigation nach Hauptkategorien. Die erste Kategorie ist **Tools** mit vier PDF-Werkzeugen. Alles läuft im Browser: Dateien werden nicht hochgeladen.

## Benutzen

Öffne `dist/Arbeitsplatz.html` per Doppelklick in Chrome, Edge oder Firefox. Die App braucht keine Installation und keinen Server, auch keine Internetverbindung (ohne Internet fallen nur die Webschriften auf Systemschriften zurück).

## Navigation

- **Kopfleiste:** die Hauptkategorien. Derzeit *Tools* und *Initiativen*. *Initiativen* öffnet die Initiativenplanung aus `../initiativen`.
- **Seitenfeld:** die Werkzeuge der gewählten Kategorie. Auf schmalen Bildschirmen wird es zu einer waagrechten Leiste.

Jedes Werkzeug hat eine eigene Adresse, z. B. `Arbeitsplatz.html#/tools/verkleinern`, und lässt sich als Lesezeichen speichern.

## Tools

| Werkzeug | Was es tut |
| --- | --- |
| PDF verkleinern | Komprimiert Bilder neu und räumt die Dateistruktur auf. Drei Stärken: *Schonend* (nur aufräumen), *Empfohlen* (Bilder höchstens 2000 Pixel, JPEG-Qualität 72 %), *Stark* (höchstens 1200 Pixel, 50 %). Text bleibt Text. Wird die Datei nicht kleiner, sagt die App das, statt eine größere Datei anzubieten. |
| PDF zusammenführen | Mehrere PDFs in eine Datei. Reihenfolge per Ziehen oder mit den Pfeilen ändern, Dateiname frei wählbar. |
| Seiten extrahieren | Seiten per Klick auf die Vorschau oder als Bereich wählen (`1-3, 5, 8-`). Ausgabe als eine PDF oder als ZIP mit einer PDF je Seite. |
| PDF entsperren | Entfernt Bearbeitungssperren (Drucken, Kopieren, Ändern) ohne Passwort. Für Dateien mit Öffnen-Passwort braucht es das Passwort. |

Dateien mit reiner Bearbeitungssperre lassen sich in allen Werkzeugen direkt verwenden. Dateien mit Öffnen-Passwort müssen vorher unter *PDF entsperren* geöffnet werden.

Was *Verkleinern* nicht anfasst: CMYK-Bilder, Bilder mit Farbschlüssel-Maske, Transparenzmasken und Bildformate außer JPEG und unkomprimierten/Flate-Rasterbildern. Diese bleiben unverändert.

## Entwickeln

```
arbeitsplatz/
  index.html     Gerüst
  app.css        Gestaltung (Loom-Tokens aus tokens.css, base.css)
  app.js         Kategorien, Routing und die vier Werkzeuge
  pdf-core.js    PDF-Logik
  vendor/        Bibliotheken
  build.mjs      bündelt alles in dist/Arbeitsplatz.html
```

Nach Änderungen `node build.mjs` ausführen. Zum Entwickeln `index.html` über einen lokalen Server öffnen (z. B. `python3 -m http.server` im Ordner), weil die ungebündelte Fassung die Bausteine aus `vendor/` nachlädt.

Eine neue Hauptkategorie kommt in `CATEGORIES` in `app.js`, ein neues Werkzeug in `TOOLS`.

### Bibliotheken

| Datei | Bibliothek | Lizenz |
| --- | --- | --- |
| `pdf-lib.min.js` | pdf-lib 1.17.1 | MIT |
| `qpdf.js`, `qpdf.wasm` | qpdf als WebAssembly (@neslinesli93/qpdf-wasm 0.3.1) | Apache-2.0 / ISC |
| `pdf.min.mjs`, `pdf.worker.min.mjs` | pdf.js (pdfjs-dist 6.5.438) | Apache-2.0 |
| `jszip.min.js` | JSZip | MIT / GPLv3 |

pdf.js rechnet in der Doppelklick-Fassung im Hauptthread, weil Browser aus `file://` keinen Modul-Worker starten. Bei sehr vielen Seiten bauen sich die Vorschauen deshalb nach und nach auf.

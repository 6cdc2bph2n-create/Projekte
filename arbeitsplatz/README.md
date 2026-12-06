# Arbeitsplatz

Eine Browser-App mit Navigation nach Hauptkategorien: **Tools** mit Werkzeugen für PDF und Bilder, **Informationen** mit Angaben zum eigenen Arbeitsplatz. Alles läuft im Browser: Dateien werden nicht hochgeladen.

## Benutzen

Öffne `dist/Arbeitsplatz.html` per Doppelklick in Chrome, Edge oder Firefox. Die App braucht keine Installation und keinen Server, auch keine Internetverbindung (ohne Internet fallen nur die Webschriften auf Systemschriften zurück).

## Designvarianten

`dist/` enthält dieselbe App in drei Gestaltungen. `varianten/vergleich.png` zeigt sie nebeneinander. Alle drei teilen sich den Browserspeicher, solange sie aus demselben Ordner geöffnet werden.

| Datei | Gestaltung |
| --- | --- |
| `Arbeitsplatz.html` | **Loom**: Ecru-Papier, Caslon-Überschriften, Indigo als Akzent |
| `Arbeitsplatz-Werkbank.html` | **Werkbank**: kühles Hellgrau, fette Grotesk, Signalorange. Hauptkategorien als Reiter mit gefülltem aktivem Block, Beleg mit Orangeband |
| `Arbeitsplatz-Nachtschicht.html` | **Nachtschicht**: dunkel, weiche Ecken, Mint als Akzent. Hauptkategorien als Kapseln, Werkzeuge als Karten, Beleg als erhöhte Karte |

Die Varianten liegen als Stil-Überschreibungen in `varianten/`. `node build.mjs` baut alle drei.

## Navigation

- **Kopfleiste:** die Hauptkategorien. Derzeit *Tools*, *Informationen* und *Initiativen*. *Initiativen* öffnet die Initiativenplanung aus `../initiativen`.
- **Seitenfeld:** die Werkzeuge der gewählten Kategorie. Auf schmalen Bildschirmen wird es zu einer waagrechten Leiste.

Jedes Werkzeug hat eine eigene Adresse, z. B. `Arbeitsplatz.html#/tools/verkleinern`, und lässt sich als Lesezeichen speichern.

## Tools

| Werkzeug | Was es tut |
| --- | --- |
| PDF verkleinern | Komprimiert Bilder neu und räumt die Dateistruktur auf. Drei Stärken: *Schonend* (nur aufräumen), *Empfohlen* (Bilder höchstens 2000 Pixel, JPEG-Qualität 72 %), *Stark* (höchstens 1200 Pixel, 50 %). Text bleibt Text. Wird die Datei nicht kleiner, sagt die App das, statt eine größere Datei anzubieten. |
| PDF zusammenführen | Mehrere PDFs in eine Datei. Reihenfolge per Ziehen oder mit den Pfeilen ändern, Dateiname frei wählbar. |
| Seiten extrahieren | Seiten per Klick auf die Vorschau oder als Bereich wählen (`1-3, 5, 8-`). Ausgabe als eine PDF oder als ZIP mit einer PDF je Seite. |
| PDF entsperren | Entfernt Bearbeitungssperren (Drucken, Kopieren, Ändern) ohne Passwort. Für Dateien mit Öffnen-Passwort braucht es das Passwort. |
| Text aus PDF | Liest den Text und gibt ihn gegliedert als Word-Dokument (.docx) aus: Überschriften in drei Ebenen (nach Schriftgröße und Fettdruck), Absätze, Aufzählungen und nummerierte Listen. Kopf- und Fußzeilen sowie Seitenzahlen fallen weg, über Seiten getrennte Absätze werden zusammengefügt. Seiten ohne Textebene (Scans) werden per Texterkennung gelesen. |
| Text aus Bild | Texterkennung für Fotos und Scans (PNG, JPG, WebP, BMP, GIF), auch mehrere Bilder in einem Dokument. Ausgabe gegliedert als .docx, dazu Vorschau und „Text kopieren“. Sprachen: Deutsch, Englisch oder beide. |

Dateien mit reiner Bearbeitungssperre lassen sich in allen Werkzeugen direkt verwenden. Dateien mit Öffnen-Passwort müssen vorher unter *PDF entsperren* geöffnet werden.

Grenzen der Texterkennung und Gliederung: Tabellen, Bilder und mehrspaltige Layouts werden nicht nachgebaut, sondern als Fließtext übernommen. Handschrift wird nicht zuverlässig erkannt. Schräge oder unscharfe Fotos senken die Erkennungssicherheit, die App zeigt sie im Ergebnis an.

Was *Verkleinern* nicht anfasst: CMYK-Bilder, Bilder mit Farbschlüssel-Maske, Transparenzmasken und Bildformate außer JPEG und unkomprimierten/Flate-Rasterbildern. Diese bleiben unverändert.

## Informationen

### Parameter

Zeigt Benutzername, Anmeldename, Anzeigename, E-Mail, UPN, Abteilung, Funktion, Telefon, vorgesetzte Person, Kontotyp (lokal, Active Directory, Entra ID, hybrid), Mandant, Anmeldeserver, Passwortänderung, OneDrive-Pfade (geschäftlich, privat, synchronisierte SharePoint-Bibliotheken), die echten Pfade von Desktop, Dokumente, Downloads, Basisverzeichnis, Netzlaufwerke, Gruppenmitgliedschaften, Rechnerdaten (Name, Domäne, Windows-Version, Modell, Seriennummer, IP-Adressen), Office-Version, Drucker, Region und Zeitzone.

Ein Browser darf diese Angaben nicht selbst lesen. Deshalb läuft es in drei Schritten:

1. In der App „Skript kopieren“ (oder als Datei herunterladen).
2. In PowerShell einfügen und ausführen. Das Skript (`skripte/parameter.ps1`) liest nur, ändert nichts und sendet nichts. Es legt das Ergebnis als JSON in die Zwischenablage.
3. In der App ins Feld einfügen.

Die Angaben bleiben im Browserspeicher dieses Rechners, bis sie gelöscht werden. Filter, Kopieren einzelner Werte und „Alles als Text kopieren“ sind dabei. Darunter stehen die Angaben, die der Browser selbst kennt (Betriebssystem, Browser, Sprache, Bildschirm).

Angaben aus Active Directory (Abteilung, Telefon, vorgesetzte Person usw.) gibt es nur auf Rechnern in einer Domäne mit Verbindung zum Firmennetz. Fehlende Werte stehen als „nicht ermittelt“ da.

## Entwickeln

```
arbeitsplatz/
  index.html     Gerüst
  app.css        Gestaltung (Loom-Tokens aus tokens.css, base.css)
  app.js         Kategorien, Routing und die vier PDF-Werkzeuge
  text-tools.js  Text aus PDF, Text aus Bild
  info.js        Informationen > Parameter
  pdf-core.js    PDF-Logik
  text-core.js   Texterkennung, Gliederung, Word-Ausgabe
  skripte/       PowerShell-Skript für die Parameter
  vendor/        Bibliotheken
  varianten/     Stile Werkbank und Nachtschicht
  build.mjs      bündelt alles in dist/
```

Nach Änderungen `node build.mjs` ausführen. Zum Entwickeln `index.html` über einen lokalen Server öffnen (z. B. `python3 -m http.server` im Ordner), weil die ungebündelte Fassung die Bausteine aus `vendor/` nachlädt.

Eine neue Hauptkategorie kommt in `CATEGORIES` in `app.js`. Neue Funktionen hängen sich mit `Arbeitsplatz.register('<kategorie>', { id, label, blurb, render })` an, wie in `text-tools.js` und `info.js`.

### Bibliotheken

| Datei | Bibliothek | Lizenz |
| --- | --- | --- |
| `pdf-lib.min.js` | pdf-lib 1.17.1 | MIT |
| `qpdf.js`, `qpdf.wasm` | qpdf als WebAssembly (@neslinesli93/qpdf-wasm 0.3.1) | Apache-2.0 / ISC |
| `pdf.min.mjs`, `pdf.worker.min.mjs` | pdf.js (pdfjs-dist 6.5.438) | Apache-2.0 |
| `jszip.min.js` | JSZip | MIT / GPLv3 |
| `tesseract.min.js`, `tesseract-worker.min.js`, `tesseract-core-simd-lstm.wasm.js` | Tesseract.js 7.0.0 mit tesseract.js-core 6.1.2 | Apache-2.0 |
| `deu.traineddata.gz`, `eng.traineddata.gz` | Sprachdaten tessdata_best (int) 4.0.0 | Apache-2.0 |

`tesseract-worker.min.js` ist an einer Stelle angepasst: Tesseract.js 7.0.0 reicht mitgelieferte Sprachdaten mit ihrem Inhalt statt mit ihrem Kürzel an die Erkennung weiter. Die Zeile verwendet jetzt das Kürzel (`t.code` statt `t.data`).

Die gebaute Datei ist rund 13,5 MB groß, vor allem wegen Texterkennung und Sprachdaten.

pdf.js rechnet in der Doppelklick-Fassung im Hauptthread, weil Browser aus `file://` keinen Modul-Worker starten. Bei sehr vielen Seiten bauen sich die Vorschauen deshalb nach und nach auf.

# Arbeitsplatz

Eine Browser-App mit Navigation nach Hauptkategorien: **Tools** mit Werkzeugen für PDF und Bilder, **Informationen** mit Angaben zum eigenen Arbeitsplatz. Alles läuft im Browser: Dateien werden nicht hochgeladen.

## Benutzen

Öffne `dist/Arbeitsplatz.html` per Doppelklick in Chrome, Edge oder Firefox. Die App braucht keine Installation und keinen Server, auch keine Internetverbindung (ohne Internet fallen nur die Webschriften auf Systemschriften zurück).

## Navigation

- **Kopfleiste:** die Hauptkategorien. Derzeit *Tools* und *Informationen*.
- **Seitenfeld:** die Werkzeuge der gewählten Kategorie, nach Aufgaben in Gruppen geordnet (z. B. *PDF bearbeiten*, *PDF schützen und prüfen*). Auf schmalen Bildschirmen wird es zu einer waagrechten Leiste, in der Übersicht entfällt sie.
- **Suche:** das Feld oben im Seitenfeld findet Funktionen über alle Kategorien, auch nach Stichwörtern (z. B. „Passwort“ → *PDF entsperren*, „IP“ → *Netzwerk*). Mit der Taste `/` springt man hinein, Enter öffnet den ersten Treffer, Esc leert das Feld.
- **Übersicht:** jede Kategorie zeigt ihre Funktionen mit Kurzbeschreibung, darüber die zuletzt benutzten.

Jedes Werkzeug hat eine eigene Adresse, z. B. `Arbeitsplatz.html#/tools/verkleinern`, und lässt sich als Lesezeichen speichern.

## Tools

| Werkzeug | Was es tut |
| --- | --- |
| PDF verkleinern | Komprimiert Bilder neu und räumt die Dateistruktur auf. Drei Stärken: *Schonend* (nur aufräumen), *Empfohlen* (Bilder höchstens 2000 Pixel, JPEG-Qualität 72 %), *Stark* (höchstens 1200 Pixel, 50 %). Text bleibt Text. Wird die Datei nicht kleiner, sagt die App das, statt eine größere Datei anzubieten. |
| PDF zusammenführen | Mehrere PDFs in eine Datei. Reihenfolge per Ziehen oder mit den Pfeilen ändern, Dateiname frei wählbar. |
| Seiten extrahieren | Seiten per Klick auf die Vorschau oder als Bereich wählen (`1-3, 5, 8-`). Ausgabe als eine PDF oder als ZIP mit einer PDF je Seite. |
| Seiten drehen und ordnen | Vorschau aller Seiten. Je Seite nach links oder rechts drehen, nach vorn oder hinten schieben, löschen. „Zurücksetzen“ stellt den Ausgangszustand her. |
| Seitenzahlen und Wasserzeichen | Seitenzahlen („Seite 1 von 5“, „1 / 5“, „1“), ein diagonales Wasserzeichen (z. B. ENTWURF) und ein roter Stempeltext, auf alle oder gewählte Seiten. Gedrehte Seiten werden richtig beschriftet. |
| PDF entsperren | Entfernt Bearbeitungssperren (Drucken, Kopieren, Ändern) ohne Passwort. Für Dateien mit Öffnen-Passwort braucht es das Passwort. |
| Metadaten anzeigen und entfernen | Zeigt Titel, Autor, Thema, Stichwörter, Programm und Datum. Entweder alle Angaben samt XMP-Zusatzdaten entfernen oder die Felder ändern. Anmerkungen, versteckter Text und Anhänge bleiben bestehen. |
| PDF schwärzen | Stellen auf der Seite mit der Maus markieren. Markierte Seiten werden als Bild neu aufgebaut (150 dpi), der Text darunter ist danach nicht mehr auslesbar. Unmarkierte Seiten bleiben unverändert. Lesezeichen und Dokumentinformationen gehen dabei verloren. |
| PDFs vergleichen | Zwei Fassungen laden, die Textunterschiede erscheinen automatisch, mit Hervorhebung geänderter Wörter und Seitenangabe. „Unterschiede kopieren“ liefert die Liste. Verglichen wird nur der Text, nicht Layout oder Bilder. |
| Text aus PDF | Liest den Text und gibt ihn gegliedert als Word-Dokument (.docx) aus: Überschriften in drei Ebenen (nach Schriftgröße und Fettdruck), Absätze, Aufzählungen und nummerierte Listen. Kopf- und Fußzeilen sowie Seitenzahlen fallen weg, über Seiten getrennte Absätze werden zusammengefügt. Seiten ohne Textebene (Scans) werden per Texterkennung gelesen. |
| Text aus Bild | Texterkennung für Fotos und Scans (PNG, JPG, WebP, BMP, GIF), auch mehrere Bilder in einem Dokument. Ausgabe gegliedert als .docx, dazu Vorschau und „Text kopieren“. Sprachen: Deutsch, Englisch oder beide. |
| Tabellen aus PDF in Excel | Erkennt Tabellen anhand von Zeilen und Spalten im Text und schreibt sie als .xlsx, ein Blatt je Tabelle oder alle auf einem Blatt. Zahlen im deutschen oder englischen Format werden zu Zahlen, Werte mit führender Null (Postleitzahlen) bleiben Text. Nur für PDFs mit Textebene. |
| Bilder zu PDF | Mehrere Bilder in wählbarer Reihenfolge zu einer PDF. Seitengröße A4 oder passend zum Bild, Rand, drei Qualitätsstufen. Handyfotos werden richtig herum gedreht. |
| PDF zu Bildern | Alle oder gewählte Seiten als PNG oder JPG mit 100 bis 300 dpi, bei mehreren Seiten als ZIP. |
| Bilder verkleinern und umwandeln | Längste Seite begrenzen und als JPG, PNG oder WebP speichern, auch mehrere Bilder auf einmal (ZIP). Metadaten wie der Aufnahmeort entfallen. |
| Word zu PDF | Einfache Word-Dokumente (.docx): Text mit fett und kursiv, Überschriften, Aufzählungen, nummerierte Listen und Tabellen. Nicht übernommen werden Bilder, Kopf- und Fußzeilen, Schriftarten und das genaue Layout. Für originalgetreue PDFs in Word „Speichern unter“ wählen. |

Dateien mit reiner Bearbeitungssperre lassen sich in allen Werkzeugen direkt verwenden. Dateien mit Öffnen-Passwort müssen vorher unter *PDF entsperren* geöffnet werden.

Grenzen der Texterkennung und Gliederung: Tabellen, Bilder und mehrspaltige Layouts werden nicht nachgebaut, sondern als Fließtext übernommen. Handschrift wird nicht zuverlässig erkannt. Schräge oder unscharfe Fotos senken die Erkennungssicherheit, die App zeigt sie im Ergebnis an.

Was *Verkleinern* nicht anfasst: CMYK-Bilder, Bilder mit Farbschlüssel-Maske, Transparenzmasken und Bildformate außer JPEG und unkomprimierten/Flate-Rasterbildern. Diese bleiben unverändert.

## Informationen

Drei Funktionen lesen ihre Angaben über ein kurzes PowerShell-Skript ein (*Parameter*, *Netzwerk und Verbindung*, *Software und Updates*). Der Ablauf ist überall gleich, siehe unten bei *Parameter*. Der *Support-Bericht* fasst die eingelesenen Angaben zusammen.

### Parameter

Zeigt Benutzername, Anmeldename, Anzeigename, E-Mail, UPN, Abteilung, Funktion, Telefon, vorgesetzte Person, Kontotyp (lokal, Active Directory, Entra ID, hybrid), Mandant, Anmeldeserver, Passwortänderung, OneDrive-Pfade (geschäftlich, privat, synchronisierte SharePoint-Bibliotheken), die echten Pfade von Desktop, Dokumente, Downloads, Basisverzeichnis, Netzlaufwerke, Gruppenmitgliedschaften, Rechnerdaten (Name, Domäne, Windows-Version, Modell, Seriennummer, IP-Adressen), Office-Version, Drucker, Region und Zeitzone.

Ein Browser darf diese Angaben nicht selbst lesen. Deshalb läuft es in drei Schritten:

1. In der App „Skript kopieren“ (oder als Datei herunterladen).
2. In PowerShell einfügen und ausführen. Das Skript (`skripte/parameter.ps1`) liest nur, ändert nichts und übermittelt nichts. Es legt das Ergebnis als JSON in die Zwischenablage.
3. In der App ins Feld einfügen.

Die Angaben bleiben im Browserspeicher dieses Rechners, bis sie gelöscht werden. Filter, Kopieren einzelner Werte und „Alles als Text kopieren“ sind dabei. Darunter stehen die Angaben, die der Browser selbst kennt (Betriebssystem, Browser, Sprache, Bildschirm).

Angaben aus Active Directory (Abteilung, Telefon, vorgesetzte Person usw.) gibt es nur auf Rechnern in einer Domäne mit Verbindung zum Firmennetz. Fehlende Werte stehen als „nicht ermittelt“ da.

### Netzwerk und Verbindung

Aktive Verbindung mit IP-Adresse, Gateway, DNS-Servern, Geschwindigkeit und Netzwerkprofil, alle aktiven Adapter, WLAN (Name, Signalstärke), VPN-Verbindungen und VPN-Adapter, Proxy, Domäne und DNS-Suffixe. Außerdem eine kurze Erreichbarkeitsprüfung: Gateway-Ping, Namensauflösung und Verbindungen zu Microsoft-Anmeldung, Outlook, Teams und OneDrive (Port 443). Das sind die einzigen Verbindungen, die das Skript aufbaut (`skripte/netzwerk.ps1`). Darunter stehen die Verbindungsangaben des Browsers.

### Software und Updates

Windows-Version und Build, Installationsdatum, letzter Neustart, ob ein Neustart aussteht, offene und zuletzt installierte Updates, Defender, Firewall, BitLocker, Hersteller, Modell, Seriennummer, Prozessor, Arbeitsspeicher, freier Speicher je Laufwerk und die Liste der installierten Programme (`skripte/software.ps1`). Die Abfrage offener Updates kann bis zu einer Minute dauern. Ohne Administratorrechte sind manche Angaben (z. B. BitLocker-Details) begrenzt.

### Support-Bericht

Stellt die eingelesenen Angaben zu einer Textdatei für Rückfragen beim IT-Support zusammen. Optional mit Problembeschreibung. Jeder Abschnitt lässt sich einzeln abwählen, die Vorschau zeigt, was weitergegeben wird. Die Programmliste ist vorab abgewählt. Kopieren oder als `.txt` speichern.

## Entwickeln

```
arbeitsplatz/
  index.html     Gerüst
  app.css        Gestaltung „Werkbank“ (Tokens aus tokens.css, base.css werden überschrieben)
  app.js         Kategorien, Gruppen, Suche, Routing und die vier ersten PDF-Werkzeuge
  tools-kit.js   gemeinsame Hilfen (Vorschauen, Bildlisten, Bilder lesen und schreiben, ZIP)
  pdf-tools.js   Seiten ordnen, Stempel, Metadaten, Schwärzen, Vergleichen, Bilder zu PDF, PDF zu Bildern, Bilder verkleinern
  convert-tools.js  Tabellen in Excel, Word zu PDF
  text-tools.js  Text aus PDF, Text aus Bild
  info.js        Informationen: Parameter, Netzwerk, Software (gemeinsame Vorlage für Skript-Funktionen)
  report.js      Informationen: Support-Bericht
  pdf-core.js    PDF-Logik
  text-core.js   Texterkennung, Gliederung, Word-Ausgabe
  skripte/       PowerShell-Skripte (parameter, netzwerk, software)
  vendor/        Bibliotheken
  build.mjs      bündelt alles in dist/Arbeitsplatz.html
```

Nach Änderungen `node build.mjs` ausführen. Zum Entwickeln `index.html` über einen lokalen Server öffnen (z. B. `python3 -m http.server` im Ordner), weil die ungebündelte Fassung die Bausteine aus `vendor/` nachlädt.

Eine neue Hauptkategorie kommt in `CATEGORIES` in `app.js`. Neue Funktionen hängen sich mit `Arbeitsplatz.register('<kategorie>', { id, group, label, blurb, keywords, render })` an, wie in `pdf-tools.js` und `info.js`. `group` muss einer der in `CATEGORIES[].groups` genannten Namen sein, `keywords` sind zusätzliche Suchwörter. Neue Skripte gehören in `skripte/` und in die Liste in `build.mjs`.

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

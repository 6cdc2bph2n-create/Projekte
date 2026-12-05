# E-Mail-Assistent für Vertragsvorgänge

Eine Browser-App, die Mitarbeitende in fünf Schritten zu einer fertigen Vertrags-E-Mail führt: Vorlage wählen, Voraussetzungen abhaken, Daten erfassen, E-Mail prüfen und als Outlook-Entwurf öffnen, danach CRM-Text kopieren und den Vorgang archivieren. Templates, PDFs und CRM-Links pflegt eine Administration zentral in SharePoint.

Die App besteht aus HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt. Sie lädt nichts aus dem Internet; JSZip liegt lokal in `vendor/`.

## Schnell ausprobieren

`index.html` per Doppelklick in Edge oder Chrome öffnen. Die App startet im **lokalen Testmodus** mit Beispieldaten im Browserspeicher. Startpasswort für die Administration: `admin`.

Für einen Serien-Test liegt `beispiel/empfaenger.csv` bei (6 gültige Zeilen, 1 Zeile mit ungültiger E-Mail).

Für den Betrieb auf SharePoint: [sharepoint-setup.md](sharepoint-setup.md).

## Ablauf

| Schritt | Was passiert |
|---|---|
| **1 Vorlage** | Auswahl zwischen Standard- und Ansprechpartner-Templates (Filter nach Typ, Suche). Nach der Auswahl erscheinen die Vertragshinweise und die Prozessbeschreibung. Ist ein PDF hinterlegt, zeigt ein Badge Dateiname und Größe. |
| **2 Vorabprüfung** | Template-eigene Checkliste. Erst wenn alle Punkte abgehakt sind, wird Schritt 3 freigeschaltet. Der Zeitpunkt der Bestätigung landet im Protokoll. |
| **3 Daten** | *Einzeln*: Kundennummer, Produkt, Datum (TT.MM.JJJJ, mit Kalender), Gesprächspartnertyp, Anrede, Name, E-Mail. Bei Typ **EU** erscheinen Paare aus 2. Name und 2. E-Mail, beliebig erweiterbar. *Serie*: CSV mit bis zu 50 Empfängern, Prüfung je Zeile, fehlerhafte Zeilen werden übersprungen. |
| **4 E-Mail** | Vorschau mit An, CC, Betreff, Text und Anhangskarte. **Bearbeiten** macht alles änderbar, auch Anhänge (entfernen, weitere PDFs hinzufügen). **In Outlook öffnen** lädt eine `.eml` herunter. Serie: Liste aller Empfänger, Einzel-Öffnen pro Zeile und **Alle als ZIP**. Optional eine zweite, interne E-Mail an die Administration mit allen Vorgangsdaten. |
| **5 Abschluss** | Konfigurierbare CRM-Links mit Platzhaltern in der URL, CRM-Mustertext mit Kopieren-Knopf, Archivierung (SharePoint-Liste bzw. lokal) und Protokoll als JSON, TXT oder Druckansicht. |

### So öffnet Outlook den Entwurf

Die `.eml`-Datei enthält den Header `X-Unsent: 1`. Klassisches Outlook für Windows öffnet sie dadurch als neue, noch nicht gesendete E-Mail mit Empfängern, Betreff, formatiertem Text und PDF-Anhang. Nach dem Download die Datei im Browser anklicken. In Edge und Chrome lässt sich über das Download-Menü „Dateien dieses Typs immer öffnen“ einstellen, dann öffnet Outlook sie direkt.

Das neue Outlook für Windows und Outlook im Web werten `X-Unsent` nach derzeitigem Stand nicht aus und zeigen die Datei nur als gelesene Nachricht. Mit diesen Clients muss die E-Mail von dort aus weitergeleitet oder kopiert werden.

## Platzhalter

In Betreff, Text, An/CC, Textbausteinen, CRM-Links und Administrations-E-Mail:

| Platzhalter | Inhalt |
|---|---|
| `{{Kundennummer}}` `{{Produkt}}` `{{Datum}}` | aus Schritt 3, Datum als TT.MM.JJJJ |
| `{{Gespraechspartner}}` `{{Gespraechspartnertyp}}` `{{Email}}` | Empfänger; in der Serie aus der CSV-Zeile |
| `{{Briefanrede}}` | „Sehr geehrte Frau Dr. Müller“, „Sehr geehrter Herr Weber“, sonst „Guten Tag …“ |
| `{{Anrede}}` `{{Titel}}` `{{Vorname}}` `{{Nachname}}` | CSV-Spalten (im Einzelmodus aus dem Namen abgeleitet) |
| `{{Textbaustein}}` | Baustein des gewählten Gesprächspartnertyps (nur Ansprechpartner-Templates) |
| `{{Name_2}}` `{{Email_2}}`, `{{Name_3}}` `{{Email_3}}` … | EU-Paare |
| `{{EU_Liste}}` | Liste aller EU-Paare |
| `{{Vorlage}}` `{{Heute}}` `{{Zeitstempel}}` `{{VorgangsID}}` | Metadaten |
| `{{Empfaenger}}` `{{Modus}}` `{{Anhang}}` | nur im CRM-Mustertext |

Groß-/Kleinschreibung und Umlaute sind egal: `{{email}}` und `{{Gesprächspartner}}` funktionieren ebenfalls. Unbekannte Platzhalter bleiben stehen und werden in der Vorschau gelb markiert.

Pro Template lässt sich einstellen, ob EU-Paare in **CC**, zusätzlich ins **An**-Feld oder **nur über Platzhalter** eingebunden werden.

## CSV-Format

```
Vorname;Nachname;Anrede;Email;Titel
Anna;Schmidt;Frau;anna.schmidt@example.com;Dr.
```

Trennzeichen `;` oder `,` werden erkannt, Anführungszeichen ebenso. UTF-8 (mit oder ohne BOM) und der Excel-Export in Windows-1252 werden gelesen. Alternative Spaltennamen wie `E-Mail`, `Mail`, `First Name` oder `Last Name` werden zugeordnet. Höchstens 50 Empfänger; weitere Zeilen und doppelte Adressen werden als Fehler markiert.

## Administration

Passwortgeschützt (SHA-256-Hash). Bereiche:

- **Templates & PDFs**: Name, Art, Typ, Reihenfolge, aktiv/inaktiv, Vertragshinweise, Prozessschritte, Checkliste, E-Mail (An, CC, Betreff, Text im Editor mit Platzhalter-Auswahl und HTML-Ansicht), Textbausteine je Typ, PDF hochladen, ansehen, ersetzen, entfernen oder ein SharePoint-Dokument verknüpfen.
- **CRM-Links & Mustertext**: mindestens 3 Links, URL mit Platzhaltern.
- **Administrations-E-Mail**: Empfänger, Betreff, Einleitung.
- **Einstellungen**: Gesprächspartnertypen, Passwort.
- **Daten & Export**: JSON-Export inklusive PDFs, Import, Beispieldaten.

Das Passwort ist eine Bedienschranke, kein Zugriffsschutz. Wer Vorlagen ändern darf, regeln die Berechtigungen der SharePoint-Liste (siehe [sharepoint-setup.md](sharepoint-setup.md#13-berechtigungen)).

## Dateien

```
index.html              App-Shell, Konfiguration EA_CONFIG
css/                    tokens.css (Farben, Abstände), base.css, app.css
js/util.js              Hilfsfunktionen, SHA-256, Base64, HTML-Bereinigung
js/placeholders.js      Platzhalter-Ersetzung, Briefanrede
js/csv.js               CSV-Parser und Prüfung
js/eml.js               MIME-Builder für .eml mit X-Unsent und Anhängen
js/sharepoint-client.js REST-Aufrufe, X-RequestDigest
js/storage-service.js   SharePoint-Listen oder localStorage, Export/Import
js/state.js             Vorgangszustand, Freischaltregeln, Modal
js/editor.js            Rich-Text-Editor
js/steps/step1…5        die fünf Schritte
js/archiv.js            Archiv-Ansicht
js/admin.js             Administration
js/app.js               Start und Navigation
vendor/jszip.min.js     JSZip 3.10.2 (MIT), lokal
seed/seed-data.js       Beispiel-Templates und Muster-PDFs
beispiel/empfaenger.csv Beispiel für den Serienversand
build.mjs               bündelt alles zu dist/EmailAssistent.aspx und .html
```

`index.html` läuft direkt aus dem Ordner. Die Skripte sind klassische `<script>`-Dateien ohne ES-Module, damit sie auch per Doppelklick (`file://`) laden. Für SharePoint erzeugt `node build.mjs` eine einzige Datei mit allem darin.

## Browser

Aktuelle Versionen von Edge, Chrome und Firefox. Getestet mit Chromium.

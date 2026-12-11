# Folienportal

Eine HTML-Seite für eine zentrale PowerPoint in SharePoint. Admins veröffentlichen neue Fassungen, alle anderen sehen die Präsentation im Browser, führen sie im Vollbild vor, laden das Original herunter oder stellen sich einzelne Folien zu einer eigenen PowerPoint zusammen. Ausgelegt für rund 100 Folien und bis zu 199 User.

## Was die Seite kann

**Alle User**

- **Folienwand:** jede Folie als Vorschaubild mit Nummer und Titel, Suche nach Titel.
- **Präsentieren:** Klick auf eine Folie oder „Präsentieren“ startet das Vollbild. Auch nur die ausgewählten Folien lassen sich vorführen.
- **Original herunterladen** als `.pptx`.
- **Folien auswählen** per Häkchen (Umschalt-Klick wählt einen Bereich), „Alle“/„Keine“ oder Eingabe wie `1-5, 12, 40-42`. „Auswahl als PowerPoint“ erzeugt im Browser eine neue `.pptx` mit genau diesen Folien in Originalreihenfolge, mit Notizen, Layouts und Design.
- **Versionen:** Ein Banner zeigt, wenn es eine neue Version gibt, mit der Änderungsnotiz. Ältere Versionen bleiben über das Versionsmenü oben links erreichbar.

**Admins** (zusätzlich, Reiter „Verwaltung“)

1. PowerPoint und die PDF-Fassung derselben Datei hochladen, Änderungsnotiz schreiben.
2. Die Seite prüft, ob Folienzahl und PDF-Seiten zusammenpassen, und zeigt die ersten vier Folien zum Abgleich.
3. „Als Version N veröffentlichen“: Die Nummer zählt automatisch hoch.
4. „Alle informieren“: E-Mail an alle User der Lesegruppe (in BCC) und ein Beitrag im Teams-Kanal. Betreff und Text sind vorbefüllt und änderbar.

Tasten in der Präsentation:

| Taste | Wirkung |
| --- | --- |
| → ↓ Leertaste Bild↓ | nächste Folie |
| ← ↑ Bild↑ | vorige Folie |
| Pos1, Ende | erste, letzte Folie |
| Zahl, dann Enter | zu dieser Foliennummer springen |
| F | Vollbild an/aus |
| Esc | beenden (im Vollbild zweimal) |

Ein Klick ins linke Drittel der Folie geht zurück, sonst vor.

## Warum PowerPoint *und* PDF?

Ein Browser kann PowerPoint nicht selbst darstellen. Die Ansicht entsteht deshalb aus dem PDF, das PowerPoint selbst erzeugt (Datei › Exportieren › PDF/XPS-Dokument erstellen), und sieht damit genauso aus wie in PowerPoint. Die automatische Umwandlung durch Microsoft Graph wäre bequemer, ist aber auf Dateien bis 2 MB begrenzt; für kleine Dateien bietet die Seite sie als Knopf an.

Animationen und Folienübergänge spielt die Ansicht nicht ab. Wer sie braucht, lädt das Original herunter.

Ausgeblendete Folien lässt PowerPoint beim PDF-Export weg. Das Portal erkennt das, zeigt diese Folien nicht an und lässt sie nicht auswählen. Im Original bleiben sie enthalten.

## Wer was darf

Die Rechte setzt **SharePoint** durch, nicht die Seite. Die Seite arbeitet immer mit den Rechten der angemeldeten Person.

| SharePoint-Gruppe | Berechtigung auf der Bibliothek | Folge |
| --- | --- | --- |
| Folienportal Admins | Bearbeiten | sieht „Verwaltung“, darf veröffentlichen |
| Folienportal Leser | Lesen | sieht, präsentiert, lädt herunter; kann nichts ändern |

Ob jemand Admin ist, liest die Seite aus seinen tatsächlichen Rechten auf der Bibliothek. Ein User, der die Seite manipuliert, scheitert beim Hochladen an SharePoint.

Was ein User herunterlädt, ist eine Kopie. Das Original in SharePoint bleibt unverändert.

## Ablage in SharePoint

```
Folienportal/                 (Dokumentbibliothek)
├── manifest.json             Liste aller Versionen: Nummer, Datum, Admin, Notiz, Folientitel
├── v1/Praesentation.pptx
├── v1/Praesentation.pdf
├── v2/…
```

`manifest.json` wird mit einer Versionsprüfung (eTag) geschrieben. Veröffentlichen zwei Admins gleichzeitig, bekommt der zweite eine Meldung statt eines überschriebenen Stands.

## Einrichten

### 1. SharePoint

1. Auf einer Site (z. B. `https://contoso.sharepoint.com/sites/Vertrieb`) eine Dokumentbibliothek **Folienportal** anlegen.
2. Bibliothekseinstellungen › Berechtigungen: Vererbung beenden.
3. Zwei SharePoint-Gruppen anlegen: **Folienportal Admins** mit *Bearbeiten*, **Folienportal Leser** mit *Lesen*. Die User eintragen, gern auch eine Entra-ID-Gruppe oder Verteilerliste als Ganzes.

### 2. App-Registrierung (einmalig, braucht eine Administratorin oder einen Administrator von Entra ID)

1. [Entra Admin Center](https://entra.microsoft.com) › Anwendungen › App-Registrierungen › **Neue Registrierung**
   - Name: `Folienportal`
   - Kontotypen: *Nur Konten in diesem Organisationsverzeichnis*
   - Umleitungs-URI: Plattform **Single-Page-Anwendung (SPA)**, `http://localhost:8765/`
2. **API-Berechtigungen** › Berechtigung hinzufügen, alle *delegiert*:
   - Microsoft Graph: `User.Read`, `Sites.Read.All`, `Sites.ReadWrite.All`, `Mail.Send`, `ChannelMessage.Send`
   - SharePoint: `AllSites.Read`
3. **Administratorzustimmung für … erteilen** klicken, sonst muss jede Person einzeln zustimmen.
4. Von der Übersichtsseite *Anwendungs-ID (Client)* und *Verzeichnis-ID (Mandant)* notieren.

Delegierte Rechte bedeuten: Die App kann nie mehr als die angemeldete Person. `Sites.ReadWrite.All` nützt einem Leser nichts, weil SharePoint ihm das Schreiben verweigert. `Mail.Send` und `ChannelMessage.Send` werden nur abgefragt, wenn ein Admin auf „Benachrichtigung senden“ klickt.

### 3. config.js

`config.example.js` als `config.js` neben `Folienportal.html` legen und ausfüllen: Tenant- und Client-ID, Site-URL, Bibliotheksname, die beiden Gruppennamen und optional Team und Kanal.

**Team- und Kanal-ID finden:** In Teams beim Kanal auf „…“ › *Link zum Kanal abrufen*. Im Link steht die Kanal-ID nach `/channel/` (`19:…@thread.tacv2`, URL-dekodiert) und die Team-ID als `groupId=`.

Bleibt `clientId` leer, startet das Portal im **Demo-Modus**.

### 4. Verteilen

Den Ordner `dist/` an alle verteilen, z. B. über ein Netzlaufwerk oder als ZIP:

```
Folienportal.html
config.js
Folienportal-starten.cmd
start.ps1
```

Starten mit Doppelklick auf **Folienportal-starten.cmd**. Das öffnet `http://localhost:8765` im Standardbrowser. Das Fenster muss offen bleiben, solange das Portal genutzt wird.

Warum nicht einfach die HTML-Datei doppelklicken? Microsoft lässt die Anmeldung nur von `http://`- oder `https://`-Adressen zu, nicht von `file://`. Der Starter ist ein kleiner Webserver in PowerShell ohne Installation. Wer `Folienportal.html` trotzdem direkt öffnet, bekommt diesen Hinweis angezeigt.

Später lässt sich dieselbe Datei ohne Änderung auf einen Webserver legen (z. B. Azure Static Web Apps). Dann die dortige Adresse als weitere SPA-Umleitungs-URI in der App-Registrierung eintragen; der Starter entfällt.

## Demo-Modus

`Folienportal.html?demo=1` oder leeres `clientId`: Die Seite arbeitet ohne Microsoft 365. Versionen liegen nur im Browser, oben rechts wechselt man zwischen Admin und User. E-Mail und Teams werden nicht versendet, die Seite meldet nur, was sie getan hätte, mit 199 erfundenen Empfängern.

## Grenzen

- E-Mails gehen vom Postfach des veröffentlichenden Admins. Bis 450 Empfänger pro Mail, darüber teilt die Seite auf.
- Die Empfänger kommen aus der Gruppe „Folienportal Leser“. Steht dort eine Entra-ID-Gruppe oder Verteilerliste, bekommt deren Adresse die Mail.
- Der Teams-Beitrag braucht eine Person, die Mitglied des Teams ist.
- Die heruntergeladenen Dateien werden je Version im Browser zwischengespeichert. Die beiden neuesten bleiben, ältere werden gelöscht.
- Die Auswahl-PowerPoint ist mit LibreOffice und python-pptx geprüft. Vor dem Start bitte einmal in eurem PowerPoint öffnen. Dort darf keine Reparaturmeldung erscheinen.

## Checkliste nach der Einrichtung

- [ ] Admin meldet sich an und sieht den Reiter „Verwaltung“
- [ ] Admin veröffentlicht Version 1, `manifest.json` und `v1/` liegen in der Bibliothek
- [ ] E-Mail kommt bei einem Testuser an, Beitrag steht im Teams-Kanal
- [ ] Testuser sieht keine „Verwaltung“ und kann in der Bibliothek keine Datei ändern
- [ ] Testuser lädt eine Auswahl herunter, PowerPoint öffnet sie ohne Reparaturmeldung
- [ ] Admin veröffentlicht Version 2, beim Testuser erscheint das Banner

## Entwickeln

```
npm install
node build.mjs            # erzeugt dist/Folienportal.html (eine Datei, ~2 MB)
node serve.mjs            # http://localhost:8765 unter macOS/Linux
npm test                  # Tests der PowerPoint-Zusammenstellung (braucht python-pptx und LibreOffice)
node test/e2e.mjs         # Browser-Durchlauf im Demo-Modus (braucht Playwright)
```

| Datei | Aufgabe |
| --- | --- |
| `src/main.js` | Oberfläche, Auswahl, Veröffentlichen, Benachrichtigen |
| `src/pptx.js` | Folien lesen und eine PowerPoint mit ausgewählten Folien bauen: Beziehungen, Abschnitte, benutzerdefinierte Präsentationen, verwaiste Medien und Inhaltstypen werden aufgeräumt; Links auf entfernte Folien fallen weg |
| `src/viewer.js` | Vorschaubilder und Vollbild mit pdf.js |
| `src/store-sharepoint.js` | Microsoft Graph und SharePoint REST: Bibliothek, Upload in Teilen, Manifest, Rechte, Empfänger, Mail, Teams |
| `src/store-demo.js` | gleiche Schnittstelle, gespeichert im Browser |
| `src/auth.js` | Anmeldung mit MSAL (Popup) |
| `src/manifest.js` | Versionsliste, Zuordnung Folie ↔ PDF-Seite |

Gebündelt werden `@azure/msal-browser`, `pdfjs-dist` und `jszip` (MIT bzw. Apache 2.0). Das Design nutzt die Hallmark-Tokens „Loom“ wie `initiativen/`.

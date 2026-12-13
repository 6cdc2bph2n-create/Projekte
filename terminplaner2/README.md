# Terminplaner2

Terminplaner2 plant 1:1-Termine mit Microsoft 365, genau wie der [Terminplaner](../terminplaner/). Der Unterschied: **Alles steckt in einer einzigen Datei, `Terminplaner2.html`.** Darin sind die Oberfläche, die Planungslogik und die PowerShell-Skripte. Du brauchst keinen Server, keine Installation und keinen Ordner mit Skripten.

## Start

`Terminplaner2.html` doppelklicken. Die Seite öffnet sich im Browser und funktioniert auch offline. Eingaben bleiben im Browser gespeichert (localStorage), bis du „Alles zurücksetzen“ klickst.

## Ablauf in fünf Schritten

1. **Konfiguration.** Hier legst du fest:
   - einmalig oder jeden Monat;
   - Dauer, Puffer, Höchstzahl pro Tag;
   - Wochentage mit frühestem und spätestem Start (nie Wochenende);
   - Bundesland für Feiertage und eigene Sperrtage;
   - Betreff und Text mit Variablen wie `{Monat}` und `{Jahr}`;
   - ob eine Teams-Besprechung angehängt wird.

   Fehler erscheinen direkt am Feld. Mit „JSON speichern/laden“ sicherst du die Konfiguration. Das Format ist dasselbe wie `config.json` im Terminplaner.
2. **Teilnehmer.** Eine CSV mit den Spalten `Name`, `Vorname` und `Email` hineinziehen. Als Trennzeichen gehen `;`, `,` oder Tab, als Kodierung UTF-8 oder Windows-1252 (Excel). Doppelte, ungültige und deine eigene Adresse werden aussortiert.
3. **Kalender.** „Skript herunterladen“ erzeugt `terminplaner2-kalender-lesen.ps1`. Das Skript führst du aus (siehe unten). Es meldet dich bei Microsoft 365 an, liest Frei/Belegt für dich und alle Teilnehmer und legt `terminplaner2-kalender-….json` im Download-Ordner ab. Diese Datei ziehst du zurück in die Seite. Das Skript liest nur, es ändert nichts.
4. **Planen & Vorschau.** „Termine suchen“ plant sofort im Browser. In der Tabelle kannst du Datum, Uhrzeit und Betreff ändern oder Termine abwählen. „Erneut prüfen“ zeigt Konflikte. Die Vorschau lässt sich als CSV exportieren und wieder importieren, im selben Format wie beim Terminplaner.
5. **Senden.** „Skript herunterladen“ erzeugt `terminplaner2-senden.ps1` mit allen ausgewählten Terminen ohne Konflikt. Das Skript:
   - prüft jeden Termin noch einmal gegen die **aktuellen** Kalender;
   - zeigt die Liste und fragt nach;
   - legt die Termine in deinem Kalender an, die Teilnehmer bekommen die Einladung;
   - schreibt `terminplaner2-ergebnis-….json`.

   Diese Datei ziehst du zurück in die Seite. Die Vorschau zeigt dann, was gesendet wurde. Ein zweiter Lauf desselben Skripts legt nichts doppelt an.

**Ohne Microsoft 365 ausprobieren:**
- In Schritt 2 auf „Beispielliste laden“ klicken.
- In Schritt 3 auf „Demo-Kalender erzeugen“ klicken.
- In Schritt 5 auf „Senden simulieren“ klicken.

## Warum Skripte statt direkter Anmeldung?

Eine HTML-Datei, die per Doppelklick geöffnet wird (`file://`), kann sich nicht bei Microsoft 365 anmelden. Microsoft Entra ID erlaubt als Rückleitungsadresse nur `https://` oder `http://localhost`. Deshalb erledigt die Seite alles, was ohne Anmeldung geht. Den Zugriff auf die Kalender übernehmen zwei kurze PowerShell-Skripte. Sie werden mit deinen Daten fertig erzeugt, du führst sie mit deinem eigenen Konto aus.

## Skripte ausführen

Drei Wege, alle gleichwertig:

- **Rechtsklick** auf die heruntergeladene `.ps1` und „Mit PowerShell ausführen“ wählen.
- **Kopieren und einfügen:** In der Seite auf „Skript kopieren“ klicken, PowerShell öffnen, mit Rechtsklick einfügen und Enter drücken. Das funktioniert auch dann, wenn die Ausführungsrichtlinie Skriptdateien blockiert.
- **Befehl** (falls „Mit PowerShell ausführen“ blockiert ist):
  `powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\terminplaner2-senden.ps1"`

Das Sende-Skript kennt folgende Schalter:
- `-NurAnzeigen`: nur prüfen und auflisten, nichts anlegen;
- `-Ja`: ohne Rückfrage senden;
- `-Ordner <Pfad>`: Ergebnis woanders ablegen.

## Voraussetzungen

- Windows PowerShell 5.1 oder PowerShell 7.
- Modul `Microsoft.Graph.Authentication`. Fehlt es, bietet das Skript die Installation für deinen Benutzer an (`Install-Module Microsoft.Graph.Authentication -Scope CurrentUser`).
- Berechtigungen `Calendars.ReadWrite` und `User.Read`, wie beim Terminplaner. Falls deine IT eine eigene App-Registrierung vorgibt, trägst du ClientId und TenantId unter Konfiguration → Erweitert ein.
- Ein aktueller Browser (Edge, Chrome oder Firefox).

## Regeln beim Planen

Es gelten dieselben Regeln wie im Terminplaner. Ein Abgleich mit der PowerShell-Version auf den Beispieldaten ergibt identische Termine.

- **Wann ein Termin möglich ist:**
  - Nur an den gewählten Wochentagen, im erlaubten Startfenster und im gewählten Raster.
  - Nie am Wochenende, an Feiertagen des Bundeslands, an Sperrtagen oder in der Vergangenheit.
- **Was frei sein muss:**
  - Dein Kalender, einschließlich Puffer vor und nach dem Termin.
  - Der Kalender des Teilnehmers.
  - Liefert Microsoft 365 für einen Teilnehmer kein Frei/Belegt (zum Beispiel bei externen Adressen), wird nur dein Kalender geprüft. Die Vorschau zeigt dazu einen Hinweis.
- **Was als belegt zählt:**
  - Belegt, abwesend und unbekannt.
  - „Mit Vorbehalt“ nur, wenn der Schalter dafür aktiv ist.
- **Verteilung:**
  - „Gleichmäßig“ bevorzugt die Tage mit den wenigsten Terminen.
  - „Frühestmöglich“ nimmt den ersten freien Slot.

## Entwicklung

```
src/index.html        Seitengerüst
src/app.css           Gestaltung
src/logik.js          Planungslogik ohne Oberfläche (Feiertage, Konfiguration, CSV, Planer)
src/app.js            Oberfläche
src/ps/Gemeinsam.ps1  gemeinsame PowerShell-Hilfen (Anmeldung, Graph mit Wiederholung, Frei/Belegt)
src/ps/Kalender-lesen.ps1, src/ps/Senden.ps1   Skriptvorlagen mit Platzhalter __DATEN__
build.mjs             fügt alles zu Terminplaner2.html zusammen
tests/                Logik-Tests (node), Skript-Tests (Pester), Browser-Durchlauf (Playwright)
```

Nach jeder Änderung in `src/` neu bauen: `node build.mjs`.

Tests:

```
node --test tests/logik.test.mjs
pwsh -c "Invoke-Pester tests/Skripte.Tests.ps1"
node tests/browser.e2e.js
```

- `Invoke-Pester` braucht Pester 5 oder neuer.
- `browser.e2e.js` braucht Playwright mit Chromium und `pwsh` im PATH, oder den Pfad in der Umgebungsvariable `PWSH`.
- Die Pester-Tests und der Browser-Durchlauf führen die eingebetteten Skripte gegen ein nachgebautes Microsoft Graph aus.
- Ein Test gegen einen echten Microsoft-365-Tenant und unter Windows PowerShell 5.1 steht noch aus.

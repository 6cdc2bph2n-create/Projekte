# Terminplaner für Microsoft 365

PowerShell-Werkzeug, das 1:1-Termine zwischen dir und jeder Person einer Liste plant und als Outlook-Einladung mit Teams-Link verschickt. Es sucht freie Zeiten in deinem Kalender und im Kalender des Teilnehmers und hält dabei deine Regeln ein: Wochentage, Zeitfenster je Wochentag, Dauer, Puffer, Höchstzahl pro Tag und Feiertage. Am Wochenende plant es nie.

Es gibt zwei Wege, die denselben Code nutzen und sich mischen lassen:

- **Browser-Oberfläche:** `Start-Terminplaner.cmd` doppelklicken. Konfiguration im Formular, Teilnehmerliste per Drag & Drop, Vorschau im Browser bearbeiten, Senden mit Fortschrittsanzeige. Siehe [Oberfläche](#oberfläche).
- **Kommandozeile:** `Planen.ps1` sucht die Termine und schreibt eine Vorschau als CSV, die du in Excel prüfst. `Senden.ps1` prüft jede Zeile noch einmal, legt die Termine an und verschickt die Einladungen.

In beiden Fällen passiert im Kalender erst etwas, wenn du ausdrücklich sendest.

## Oberfläche

```
Start-Terminplaner.cmd          normal, mit Microsoft 365
Start-Terminplaner.cmd -Demo    zum Ausprobieren ohne Microsoft 365
```

Ein PowerShell-Fenster öffnet sich und startet einen kleinen Webserver, danach öffnet sich der Browser. Das PowerShell-Fenster muss offen bleiben, solange du arbeitest. Beenden mit dem Knopf „Beenden“ oben rechts oder mit Strg+C im PowerShell-Fenster.

Die vier Schritte:

1. **Konfiguration:** alle Parameter aus der Tabelle unten als Formular. Fehler erscheinen direkt am Feld. „JSON speichern“ und „JSON laden“ verwenden dieselbe Datei wie `Planen.ps1`.
2. **Teilnehmer:** die CSV-Datei auf die Fläche ziehen. Warnungen zu Dubletten, ungültigen oder eigenen Adressen stehen darunter.
3. **Planen & Vorschau:** Erst oben rechts bei Microsoft 365 anmelden, dann „Termine suchen“. In der Tabelle kannst du Termine abwählen und Datum, Startzeit und Betreff ändern. „Erneut prüfen“ zeigt, ob geänderte Termine noch frei sind und die Regeln einhalten. „CSV exportieren“ und „CSV importieren“ nutzen das Format von `Senden.ps1`.
4. **Senden:** Vor dem Senden prüft das Tool alle ausgewählten Termine noch einmal gegen die aktuellen Kalender. Termine mit Konflikt bleiben liegen, außer du setzt das Häkchen „trotzdem senden“. Termine am Wochenende werden nie gesendet. Der Fortschritt erscheint live, „Stopp“ hält nach dem laufenden Termin an. Bereits gesendete Termine tragen eine EventId und werden nicht doppelt verschickt.

Deine Eingaben speichert der Browser lokal. Nach einem Neustart ist alles wieder da.

**Sicherheit.** Der Server ist nur auf diesem Rechner erreichbar (`http://localhost`). Jede Sitzung bekommt ein zufälliges Token, das in der Adresse aus dem PowerShell-Fenster steckt. Anfragen ohne dieses Token, von fremden Webseiten oder über fremde Hostnamen lehnt der Server ab.

**Warum nicht einfach eine HTML-Datei?** Eine per Doppelklick geöffnete HTML-Datei (`file://`) kann sich nicht bei Microsoft 365 anmelden. Microsoft erlaubt als Rückleitungsadresse nur `https://` oder `http://localhost`. Ein reines Browser-Tool bräuchte zudem eine eigene App-Registrierung vom Typ „Single-Page-Application“. Der kleine lokale Server umgeht beides und nutzt dieselbe Anmeldung wie die Skripte.

**Ausführungsrichtlinie.** `Start-Terminplaner.cmd` startet PowerShell mit `-ExecutionPolicy Bypass`, nur für diesen Aufruf. Verbietet eine Gruppenrichtlinie das, braucht es eine Freigabe der IT oder signierte Skripte. Ist der Port 8765 belegt, nimmt der Server den nächsten freien und meldet die Adresse im PowerShell-Fenster.

## Voraussetzungen

- Windows PowerShell 5.1 oder PowerShell 7
- Das Modul Microsoft Graph Authentication:
  ```powershell
  Install-Module Microsoft.Graph.Authentication -Scope CurrentUser
  ```
- Ein Microsoft-365-Konto mit Exchange-Postfach

Bei der ersten Anmeldung fragt Microsoft nach den Berechtigungen `Calendars.ReadWrite` (Kalender lesen und Termine anlegen) und `User.Read` (eigene Adresse). In vielen Unternehmen braucht die App „Microsoft Graph Command Line Tools“ dafür eine Admin-Zustimmung. Erscheint die Meldung „Genehmigung erforderlich“, gibt es zwei Wege:

- Die IT erteilt der App „Microsoft Graph Command Line Tools“ die Zustimmung für diese zwei Berechtigungen.
- Die IT legt in Entra ID eine eigene App-Registrierung an. Dafür als Plattform „Mobile und Desktopanwendungen“ mit der Umleitungs-URI `http://localhost` wählen und die delegierten Berechtigungen `Calendars.ReadWrite` und `User.Read` erteilen. Anwendungs-ID und Mandanten-ID kommen als `ClientId` und `TenantId` in die Konfiguration.

## Teilnehmerliste

Eine CSV-Datei mit den Spalten `Name`, `Vorname` und `Email`:

```
Name;Vorname;Email
Müller;Anna;anna.mueller@firma.de
Schäfer;Jörg;joerg.schaefer@firma.de
```

- Als Trennzeichen gehen `;`, `,` und Tabulator. Das Tool erkennt es selbst.
- Ein normaler „Speichern unter → CSV“-Export aus Excel funktioniert, auch mit Umlauten.
- Statt `Name` geht auch `Nachname`, statt `Email` auch `E-Mail` oder `Mail`.
- Doppelte Adressen, ungültige Adressen und deine eigene Adresse werden mit einer Warnung übersprungen.

## Konfiguration

Vorlage: [`beispiele/config.beispiel.json`](beispiele/config.beispiel.json). Kopiere sie und passe sie an.

| Parameter | Bedeutung |
| --- | --- |
| `Modus` | `Einmalig`: ein Termin je Teilnehmer im Zeitraum `Einmalig.Von` bis `Einmalig.Bis`. `Monatlich`: ein Termin je Teilnehmer und Monat, ab `Monatlich.StartMonat` im Jahr `Monatlich.Jahr` für `Monatlich.AnzahlMonate` Monate (Standard 12). |
| `DauerMinuten` | Länge jedes Termins. |
| `PufferMinuten` | Mindestabstand zwischen dem Termin und allen anderen Terminen in deinem Kalender, davor und danach. |
| `MaxTermineProTag` | Höchstens so viele dieser Termine an einem Tag. `0` heißt unbegrenzt. |
| `SlotRasterMinuten` | Abstand der möglichen Startzeiten, z. B. 15 für 09:00, 09:15, 09:30 … |
| `Wochentage` | Erlaubte Tage mit `FruehesterStart` und `SpaetesterStart` (HH:mm), für jeden Tag einzeln. `SpaetesterStart` ist die letzte erlaubte Anfangszeit, nicht das Ende. Fehlende Tage werden nicht belegt. Samstag und Sonntag lehnt das Tool ab. |
| `Bundesland` | Kürzel für die Feiertage: `BW BY BE BB HB HH HE MV NI NW RP SL SN ST SH TH`, oder `DE` für nur bundesweite Feiertage. |
| `ZusaetzlicheSperrtage` | Weitere freie Tage, z. B. `["2027-12-24", "2027-12-31"]`, Brückentage oder Urlaub. |
| `Verteilung` | `Gleichmaessig` wählt den Tag mit den wenigsten bereits geplanten Terminen und streut die Termine so über den Monat. `FruehestMoeglich` nimmt immer den nächsten freien Slot. |
| `VorlaeufigGiltAlsBelegt` | `true` behandelt „Mit Vorbehalt“ als belegt. |
| `Zeitzone` | Windows-Zeitzonen-ID, Standard `W. Europe Standard Time`. |
| `Betreff`, `Text` | Betreff und Einladungstext mit Variablen (siehe unten). |
| `TeamsBesprechung` | `true` hängt an jeden Termin einen Teams-Link. |
| `Kategorie` | Outlook-Kategorie der Termine, Standard `Terminplaner`. |
| `ErinnerungMinuten` | Erinnerung vor dem Termin. |
| `ClientId`, `TenantId` | Nur bei eigener App-Registrierung, sonst `null`. |

### Variablen für Betreff und Text

| Variable | Beispiel |
| --- | --- |
| `{Monat}` | März |
| `{MonatZahl}` | 03 |
| `{Jahr}` | 2027 |
| `{Datum}` | 03.03.2027 |
| `{Uhrzeit}` | 14:30 |
| `{Wochentag}` | Mittwoch |
| `{Vorname}`, `{Name}`, `{Email}` | aus der Teilnehmerliste |

Beispiel: `"Betreff": "Monatsgespräch {Monat} {Jahr} – {Vorname} {Name}"` ergibt „Monatsgespräch März 2027 – Anna Müller“. Eine Variable, die nicht in der Tabelle steht, meldet das Tool schon beim Start als Fehler.

### Feiertage

Das Tool berechnet die gesetzlichen Feiertage ohne Internetzugriff. Es kennt alle bundesweiten Feiertage und die Feiertage der 16 Länder (Heilige Drei Könige, Frauentag, Fronleichnam, Mariä Himmelfahrt im Saarland, Weltkindertag, Reformationstag, Allerheiligen, Buß- und Bettag). Feiertage, die nur in einzelnen Gemeinden gelten, kennt es nicht, etwa Mariä Himmelfahrt in Teilen Bayerns oder das Augsburger Friedensfest. Diese trägst du als `ZusaetzlicheSperrtage` ein.

## Kommandozeile, Schritt 1: Planen

```powershell
.\Planen.ps1 -Konfiguration .\config.json -Teilnehmer .\liste.csv
```

Ein Browserfenster öffnet sich für die Microsoft-Anmeldung. Das Tool liest dann Frei/Belegt für dich und alle Teilnehmer und plant. Die Vorschau landet in `ausgabe\vorschau_<Datum_Uhrzeit>.csv`. Daneben liegt eine Kopie der verwendeten Konfiguration, die Senden.ps1 später benutzt. Mit `-Oeffnen` öffnet sich die Vorschau gleich in Excel.

Wichtig für die Suche:

- Bei Kollegen im eigenen Unternehmen prüft das Tool beide Kalender.
- Bei externen Adressen oder Postfächern ohne Frei/Belegt-Freigabe prüft es nur deinen Kalender. In der Spalte `Hinweis` steht dann ein Vermerk.
- Startzeiten, die schon vorbei sind, plant es nicht.

## Kommandozeile, Schritt 2: Vorschau prüfen

| Spalte | Bedeutung |
| --- | --- |
| `Aktion` | `senden` oder `weglassen`. Nur Zeilen mit `senden` werden angelegt. |
| `Status` | `GEPLANT`, `KEIN_SLOT` (kein passender Termin gefunden, der Grund steht in `Hinweis`), nach dem Senden `GESENDET`, `KONFLIKT: …` oder `FEHLER: …` |
| `Datum`, `Start` | Darfst du ändern. Das Ende ergibt sich aus `DauerMinuten`. |
| `Betreff` | Darfst du ändern. Ist das Feld leer, erzeugt Senden.ps1 den Betreff neu aus der Vorlage. |
| `EventId` | Wird beim Senden gefüllt. Zeilen mit EventId sendet das Tool nicht noch einmal. |

Für eine `KEIN_SLOT`-Zeile trägst du `Datum` und `Start` von Hand ein und setzt `Aktion` auf `senden`.

Speichere die Datei wieder als CSV, nicht als .xlsx.

## Kommandozeile, Schritt 3: Senden

Zuerst ein Probelauf, der nur anzeigt, was angelegt würde:

```powershell
.\Senden.ps1 -Vorschau .\ausgabe\vorschau_20270105_101500.csv -WhatIf
```

Dann wirklich senden:

```powershell
.\Senden.ps1 -Vorschau .\ausgabe\vorschau_20270105_101500.csv
```

Vor dem Anlegen prüft das Tool jede Zeile noch einmal gegen die aktuellen Kalender und gegen alle Regeln. Seit der Vorschau kann jemand einen Termin eingestellt haben, und von Hand geänderte Zeilen könnten gegen eine Regel verstoßen. Solche Zeilen bekommen `KONFLIKT: <Grund>` und bleiben liegen. Du kannst sie in der CSV anpassen und Senden.ps1 erneut aufrufen. Mit `-Erzwingen` legt das Tool sie trotzdem an. Das gilt nicht für Termine am Wochenende, die legt es nie an.

Das Tool schreibt Status und EventId nach jedem einzelnen Termin in die CSV. Bricht der Lauf ab, startest du ihn einfach neu, und schon angelegte Termine werden übersprungen.

Weitere Schalter:

| Schalter | Wirkung |
| --- | --- |
| `-Konfiguration <Pfad>` | Eine andere Konfiguration verwenden als die Kopie neben der Vorschau. |
| `-OhnePruefung` | Keine erneute Prüfung gegen die Kalender. Zusammen mit `-WhatIf` braucht das keine Anmeldung. |
| `-Confirm` | Vor jedem Termin nachfragen. |

## Ausprobieren ohne Microsoft 365

```powershell
.\Planen.ps1 -Konfiguration .\beispiele\config.beispiel.json -Teilnehmer .\beispiele\teilnehmer.beispiel.csv `
             -Offline -BelegtDatei .\beispiele\belegt.beispiel.json -OrganisatorEmail ich@firma.de -Jetzt 2027-01-01
.\Senden.ps1 -Vorschau .\ausgabe\vorschau_….csv -WhatIf -OhnePruefung -Jetzt 2027-01-01
```

`belegt.beispiel.json` enthält erfundene Belegungen. Unter `OhneVerfuegbarkeit` stehen Adressen, deren Kalender als nicht lesbar gelten, wie bei externen Teilnehmern.

## Tests

Die Tests laufen mit Pester 5 oder neuer:

```powershell
Invoke-Pester -Path .\tests
```

Sie decken Feiertage, Konfigurationsprüfung, CSV-Import, Variablen, die Planungsregeln, die Graph-Abfragen (mit nachgebautem Graph), einen Ablauf von Planen bis Senden sowie API und Zugriffsschutz der Oberfläche ab.

## Aufbau

```
Start-Terminplaner.cmd  Doppelklick-Start der Oberfläche
Oberflaeche.ps1     lokaler Webserver der Oberfläche (-Demo, -Port, -KeinBrowser)
web/                Oberfläche (HTML, CSS, JavaScript, ohne externe Abhängigkeiten)
Planen.ps1          Kommandozeile, Schritt 1
Senden.ps1          Kommandozeile, Schritt 3
src/
  Ablauf.ps1        gemeinsamer Ablauf: planen, erneut prüfen, senden
  Api.ps1           JSON-API und Zugriffsschutz der Oberfläche
  Konfiguration.ps1 config.json lesen und prüfen, Zeiträume bilden
  CsvImport.ps1     Teilnehmerliste lesen, Vorschau schreiben und lesen
  Feiertage.ps1     Feiertage je Bundesland
  Vorlagen.ps1      Variablen in Betreff und Text
  Planer.ps1        Slot-Suche und Regeln, ohne Graph
  Graph.ps1         Anmeldung, Frei/Belegt (getSchedule), Termine anlegen, Wiederholung bei Drosselung
beispiele/          Beispielkonfiguration, -liste und -belegungen
tests/              Pester-Tests
```

Technische Details:

- Frei/Belegt kommt aus `POST /me/calendar/getSchedule`. Ein Aufruf darf höchstens 20 Postfächer und weniger als 62 Tage umfassen. Das Tool fragt deshalb in Blöcken von 20 Postfächern und 31 Tagen ab.
- Die Termine sind Einzeltermine über `POST /me/events`, keine Outlook-Serie. So bekommt jeder Monat einen eigenen freien Termin.
- Jeder Termin trägt eine `transactionId`, die aus Teilnehmer, Startzeit und Betreff gebildet wird. Exchange verwirft damit doppelte Anlagen, falls eine Anfrage wiederholt wird.
- Bei Drosselung (HTTP 429, 503, 504) wartet das Tool die von Microsoft genannte Zeit ab und versucht es bis zu viermal erneut.

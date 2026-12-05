# SharePoint-Einrichtung

Diese Anleitung richtet den E-Mail-Assistenten auf einer SharePoint-Online-Site ein. Danach laden alle Mitarbeitenden Templates, Hinweise, Checklisten, PDFs und CRM-Links aus derselben zentralen Liste, und abgeschlossene Vorgänge landen in einer gemeinsamen Archivliste.

Du brauchst:

- eine SharePoint-Online-Site, zum Beispiel `https://firma.sharepoint.com/sites/vertrieb`
- Besitzerrechte auf dieser Site
- für Teil 2 eine Person mit der Rolle **SharePoint-Administrator**

---

## Teil 1: Listen anlegen

Die App braucht zwei Listen. Die **internen Spaltennamen** müssen exakt so heißen wie unten angegeben, denn die REST-API spricht die Spalten über diese Namen an. SharePoint legt den internen Namen beim ersten Speichern einer Spalte fest. Lege die Spalten deshalb zuerst mit dem Namen aus der Tabelle an, ohne Leerzeichen und Umlaute. Den Anzeigenamen kannst du danach beliebig umbenennen.

### 1.1 Liste `EmailTemplates`

*Website-Inhalte → Neu → Liste → Leere Liste*, Name `EmailTemplates`.

Die App speichert ein Element je Template und zusätzlich ein Element mit dem Schlüssel `__settings`. Dieses Element enthält CRM-Links, CRM-Mustertext, Administrations-E-Mail, Gesprächspartnertypen und den Passwort-Hash.

| Interner Name | Spaltentyp | Einstellungen | Inhalt |
|---|---|---|---|
| `Title` | (vorhanden) | | Template-Name |
| `TemplateKey` | Eine Textzeile | Eindeutige Werte erzwingen: Ja (dafür muss die Spalte indiziert sein) | Schlüssel, z. B. `ap_kunde` |
| `Category` | Eine Textzeile | | `standard`, `ansprechpartner` oder `__settings` |
| `PartnerType` | Eine Textzeile | | `Kunde`, `Partner`, `EU`, `Intern` |
| `SortOrder` | Zahl | 0 Dezimalstellen | Reihenfolge in der Auswahl |
| `IsActive` | Ja/Nein | Standard: Ja | Template in der Auswahl anzeigen |
| `ConfigJson` | Mehrere Textzeilen | **Nur-Text**, kein Rich Text; „Unbegrenzte Länge zulassen“ auf Ja, falls angeboten | Komplettes Template als JSON |
| `PdfFileName` | Eine Textzeile | | Name des hinterlegten PDFs |
| `PdfUrl` | Mehrere Textzeilen | Nur-Text | optionaler Pfad zu einem SharePoint-Dokument |

**Anlagen** müssen in den Listeneinstellungen erlaubt sein (*Listeneinstellungen → Erweiterte Einstellungen → Anlagen: Aktiviert*, Standard bei neuen Listen). Hochgeladene PDFs werden als Anlage des jeweiligen Listenelements gespeichert.

### 1.2 Liste `EmailArchiv`

| Interner Name | Spaltentyp | Inhalt |
|---|---|---|
| `Title` | (vorhanden) | Vorgangs-ID, z. B. `VG-20261205-0930-4F2A` |
| `Kundennummer` | Eine Textzeile | |
| `Produkt` | Eine Textzeile | |
| `Vorgangsdatum` | Datum und Uhrzeit | nur Datum |
| `Gespraechspartner` | Eine Textzeile | Name, bei Serien „12 Empfänger (Serie)“ |
| `Gespraechspartnertyp` | Eine Textzeile | |
| `Vorlage` | Eine Textzeile | Template-Name |
| `Modus` | Eine Textzeile | `Einzel` oder `Serie` |
| `Empfaengeranzahl` | Zahl | |
| `AdminMailErstellt` | Ja/Nein | |
| `Protokoll` | Mehrere Textzeilen, **Nur-Text** | vollständiges Vorgangsprotokoll als JSON |

Wer einen Vorgang angelegt hat, steht automatisch in der Standardspalte *Erstellt von*.

Mehrzeilige Textspalten fassen höchstens etwa 64.000 Zeichen. Die App prüft das: Ein Template, dessen JSON größer wird, lässt sich nicht speichern, und sehr lange Protokolle (Serien mit 50 Empfängern) werden vor dem Archivieren gekürzt.

### 1.3 Berechtigungen

| Gruppe | `EmailTemplates` | `EmailArchiv` |
|---|---|---|
| Alle Mitarbeitenden, die E-Mails erstellen | Lesen | Mitwirken (Elemente hinzufügen) |
| Administration der Vorlagen | Bearbeiten | Bearbeiten |

Der Admin-Bereich der App ist mit einem Passwort geschützt, dessen SHA-256-Hash in der Liste steht. Das ist eine **Bedienschranke, kein Zugriffsschutz**: Wer die Liste lesen kann, kann den Hash lesen, und wer Schreibrechte auf `EmailTemplates` hat, kann die Liste auch direkt in SharePoint ändern. Den eigentlichen Schutz liefern die Listenberechtigungen oben. Gib daher nur der Vorlagen-Administration Bearbeitungsrechte auf `EmailTemplates`.

Optional kannst du in `EmailArchiv` unter *Erweiterte Einstellungen → Elementebene-Berechtigungen* festlegen, dass Mitarbeitende nur ihre eigenen Vorgänge lesen.

### 1.4 Listen per PnP PowerShell anlegen (optional)

Statt der Handarbeit in 1.1 und 1.2 legt dieses Skript beide Listen mit den richtigen internen Namen an. Es setzt [PnP.PowerShell](https://pnp.github.io/powershell/) und eine registrierte Entra-ID-App für die Anmeldung voraus.

```powershell
$site = "https://firma.sharepoint.com/sites/vertrieb"
Connect-PnPOnline -Url $site -Interactive -ClientId "<deine-App-ID>"

# EmailTemplates
New-PnPList -Title "EmailTemplates" -Template GenericList -EnableAttachments
Add-PnPField -List "EmailTemplates" -DisplayName "TemplateKey" -InternalName "TemplateKey" -Type Text -AddToDefaultView
Set-PnPField -List "EmailTemplates" -Identity "TemplateKey" -Values @{Indexed=$true; EnforceUniqueValues=$true}
Add-PnPField -List "EmailTemplates" -DisplayName "Category"    -InternalName "Category"    -Type Text -AddToDefaultView
Add-PnPField -List "EmailTemplates" -DisplayName "PartnerType" -InternalName "PartnerType" -Type Text -AddToDefaultView
Add-PnPField -List "EmailTemplates" -DisplayName "SortOrder"   -InternalName "SortOrder"   -Type Number -AddToDefaultView
Add-PnPField -List "EmailTemplates" -DisplayName "IsActive"    -InternalName "IsActive"    -Type Boolean -AddToDefaultView
Add-PnPField -List "EmailTemplates" -DisplayName "ConfigJson"  -InternalName "ConfigJson"  -Type Note
Add-PnPField -List "EmailTemplates" -DisplayName "PdfFileName" -InternalName "PdfFileName" -Type Text -AddToDefaultView
Add-PnPField -List "EmailTemplates" -DisplayName "PdfUrl"      -InternalName "PdfUrl"      -Type Note

# EmailArchiv
New-PnPList -Title "EmailArchiv" -Template GenericList
foreach ($f in "Kundennummer","Produkt","Gespraechspartner","Gespraechspartnertyp","Vorlage","Modus") {
  Add-PnPField -List "EmailArchiv" -DisplayName $f -InternalName $f -Type Text -AddToDefaultView
}
Add-PnPField -List "EmailArchiv" -DisplayName "Vorgangsdatum"     -InternalName "Vorgangsdatum"     -Type DateTime -AddToDefaultView
Add-PnPField -List "EmailArchiv" -DisplayName "Empfaengeranzahl"  -InternalName "Empfaengeranzahl"  -Type Number   -AddToDefaultView
Add-PnPField -List "EmailArchiv" -DisplayName "AdminMailErstellt" -InternalName "AdminMailErstellt" -Type Boolean
Add-PnPField -List "EmailArchiv" -DisplayName "Protokoll"         -InternalName "Protokoll"         -Type Note
```

`-Type Note` legt eine mehrzeilige Nur-Text-Spalte an.

---

## Teil 2: App als `.aspx` bereitstellen

### Warum `.aspx`?

SharePoint Online liefert `.html`-Dateien aus Dokumentbibliotheken nur als Download aus, der Browser zeigt sie nicht an. Eine `.aspx`-Datei wird dagegen als Seite gerendert, und weil sie von derselben Adresse wie die Site kommt, darf ihr JavaScript die REST-API mit der Anmeldung der Person aufrufen. Ein Server oder eine App-Registrierung ist dafür nicht nötig.

### Custom Script nur kurz erlauben

`.aspx`-Dateien mit Skript lassen sich nur hochladen, wenn auf der Site **Custom Script** erlaubt ist. Auf modernen Team- und Kommunikationssites ist das standardmäßig blockiert. Laut Microsoft setzt SharePoint eine Freigabe **spätestens nach 24 Stunden automatisch wieder auf „blockiert“** zurück ([Allow or prevent custom script](https://learn.microsoft.com/sharepoint/allow-or-prevent-custom-script)). Das Hochladen und jedes spätere Ersetzen der Datei muss also in so einem Zeitfenster passieren.

Freigabe durch eine Person mit der Rolle SharePoint-Administrator, entweder im **SharePoint Admin Center** (*Websites → Aktive Websites → Site wählen → Einstellungen → Benutzerdefinierte Skripts → Zulassen*) oder per PowerShell:

```powershell
Connect-SPOService -Url https://firma-admin.sharepoint.com
Set-SPOSite https://firma.sharepoint.com/sites/vertrieb -DenyAddAndCustomizePages 0
```

Bevor du das freigibst, lies die [Sicherheitshinweise von Microsoft](https://learn.microsoft.com/sharepoint/security-considerations-of-allowing-custom-script). Solange Custom Script erlaubt ist, kann jede Person mit dem Recht „Seiten hinzufügen und anpassen“ eigenes Skript auf der Site ablegen. Plane das Zeitfenster daher kurz und gezielt.

> **Im eigenen Tenant testen.** Ob eine `.aspx`-Datei nach dem automatischen Zurücksetzen weiter ausgeführt wird, hängt von den Richtlinien deines Tenants ab, etwa wenn der [Baseline Security Mode](https://learn.microsoft.com/microsoft-365/baseline-security-mode/baseline-security-mode-settings) aktiv ist. Prüfe die Seite deshalb am Tag nach dem Hochladen noch einmal. Wenn dein Tenant Custom Script grundsätzlich nicht zulässt, ist der von Microsoft empfohlene Weg ein Webpart mit dem SharePoint Framework (SPFx). Die App lässt sich dort einbetten, weil sie ohne Build-Schritt und ohne externe Abhängigkeiten auskommt. Das ist aber nicht Teil dieses Pakets.

### Schritte

1. **Konfiguration prüfen.** Öffne `dist/EmailAssistent.aspx` in einem Texteditor. Am Anfang steht:

   ```js
   window.EA_CONFIG = {
     siteUrl: '',                    // leer = automatisch erkennen
     templatesList: 'EmailTemplates',
     archiveList: 'EmailArchiv',
     forceLocal: false
   };
   ```

   Leer gelassen ermittelt die App die Site aus dem Pfad der Datei. Das funktioniert, solange die Datei in einer Bibliothek der Site liegt (z. B. `…/sites/vertrieb/SiteAssets/…`). Liegen die Listen auf einer anderen Site, trage deren URL bei `siteUrl` ein. Geänderte Listennamen trägst du ebenfalls hier ein.

   Wenn du am Quellcode etwas änderst: `node build.mjs` im Ordner `email-assistent` erzeugt `dist/EmailAssistent.aspx` neu.

2. **Custom Script für die Site erlauben** (siehe oben).

3. **Hochladen.** Öffne die Bibliothek **Websiteobjekte** (`SiteAssets`) der Site und lade `EmailAssistent.aspx` hoch. Eine eigene Bibliothek geht genauso. Lade nur die eine Datei hoch: Sie enthält bereits alle Stylesheets, Skripte, JSZip und die Beispieldaten.

4. **Aufrufen.** Öffne `https://firma.sharepoint.com/sites/vertrieb/SiteAssets/EmailAssistent.aspx`. Oben rechts muss **SharePoint** stehen (grün). Steht dort **Lokal**, zeigt ein gelber Hinweis den Grund, meist eine falsch benannte Liste.

5. **Daten anlegen.** *Administration* öffnen, mit dem Startpasswort `admin` anmelden. Die App meldet, dass die Liste leer ist. Dann entweder:
   - **Beispieldaten übernehmen**: legt 6 Beispiel-Templates mit 2 Muster-PDFs, 3 CRM-Links und die Administrations-E-Mail an, oder
   - unter *Daten & Export* eine Exportdatei aus der lokalen Testversion importieren (enthält auch die hochgeladenen PDFs).

6. **Passwort ändern** unter *Administration → Einstellungen*.

7. **Verlinken.** Nimm den Link in die Navigation der Site auf (*Bearbeiten → + → Link*) oder in ein Schnelllinks-Webpart einer Seite.

### PDFs aus einer Dokumentbibliothek

Statt ein PDF hochzuladen, kann ein Template auf ein Dokument verweisen (*Administration → Template → PDF → SharePoint-Dokument verknüpfen*). Gib den **direkten Pfad** zur Datei an:

```
https://firma.sharepoint.com/sites/vertrieb/Freigegebene Dokumente/Vertrag/AGB_2027.pdf
/sites/vertrieb/Freigegebene Dokumente/Vertrag/AGB_2027.pdf
```

Freigabelinks aus „Link kopieren“ (`…/:b:/s/…`) funktionieren nicht, weil sie auf eine Vorschauseite führen. Die App lädt das Dokument bei jeder E-Mail neu. Wird die Datei in der Bibliothek ersetzt, geht ab sofort die neue Fassung hinaus. Mitarbeitende brauchen Leserechte auf die Datei.

---

## Fehlersuche

| Anzeige | Ursache | Abhilfe |
|---|---|---|
| Badge **Lokal** und gelber Hinweis „Liste nicht erreichbar“ | Liste heißt anders, liegt auf einer anderen Site oder die Person hat keine Leserechte | Listennamen bzw. `siteUrl` in `EA_CONFIG` prüfen, Berechtigungen prüfen |
| Datei wird heruntergeladen statt angezeigt | Endung `.html` statt `.aspx` | `dist/EmailAssistent.aspx` verwenden |
| Upload der `.aspx` wird abgelehnt | Custom Script ist blockiert | Teil 2, Custom Script erlauben |
| „HTTP 400 … Column … does not exist“ beim Speichern | Interner Spaltenname weicht ab | Spalte löschen und mit dem Namen aus der Tabelle neu anlegen |
| PDF „nicht geladen“ in der Vorschau | Verknüpfter Pfad falsch oder keine Leserechte | Im Admin-Bereich „Testen“ klicken, Pfad korrigieren |
| Archivieren schlägt mit HTTP 403 fehl | Keine Schreibrechte auf `EmailArchiv` | Mitwirken-Recht vergeben |

Die Browser-Konsole (F12) zeigt bei REST-Fehlern die vollständige Meldung von SharePoint.

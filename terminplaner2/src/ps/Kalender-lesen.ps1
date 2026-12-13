# Terminplaner2 – Schritt "Kalender lesen"
# Liest Frei/Belegt für dich und alle Teilnehmer aus Microsoft 365 und speichert es als JSON-Datei
# im Download-Ordner. Diese Datei ziehst du danach in Terminplaner2.html.
# Es wird nichts im Kalender verändert.
#
# Start: Rechtsklick > "Mit PowerShell ausführen" oder den ganzen Text in ein PowerShell-Fenster einfügen.
& {
    param([string]$Ordner, [switch]$OhnePause)
#__GEMEINSAM__
    try {
        $auftrag = @'
__DATEN__
'@ | ConvertFrom-Json

        Write-Host ''
        Write-Host 'Terminplaner2 – Kalender lesen' -ForegroundColor Cyan
        $ich = Verbinde-Graph $auftrag
        $von = ConvertFrom-Kompakt $auftrag.Von
        $bis = ConvertFrom-Kompakt $auftrag.Bis
        $emails = @($auftrag.Emails) + $ich.Email
        Write-Host ("Lese Frei/Belegt für {0} Postfächer, {1:dd.MM.yyyy} bis {2:dd.MM.yyyy} ..." -f $emails.Count, $von, $bis.AddDays(-1))
        $fb = Get-FreiBelegt $emails $von $bis $auftrag.Zeitzone ([bool]$auftrag.VorlaeufigGiltAlsBelegt)

        $ausgabe = [ordered]@{
            _meta = [ordered]@{
                organisator = $ich.Email; name = $ich.Name
                von = $von.ToString('yyyy-MM-dd'); bis = $bis.ToString('yyyy-MM-dd')
                erstellt = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss'); zeitzone = $auftrag.Zeitzone
            }
            OhneVerfuegbarkeit = [object[]]@($fb.Fehler.Keys | Sort-Object)
        }
        foreach ($e in ($fb.Belegt.Keys | Sort-Object)) {
            if ($fb.Fehler.ContainsKey($e)) { continue }
            $ausgabe[$e] = [object[]]@($fb.Belegt[$e] | ForEach-Object {
                [ordered]@{ Start = $_.Start.ToString('yyyy-MM-ddTHH:mm:ss'); Ende = $_.Ende.ToString('yyyy-MM-ddTHH:mm:ss') }
            })
        }
        foreach ($e in $fb.Fehler.Keys) { Write-Warning "Kein Frei/Belegt für ${e}: $($fb.Fehler[$e])" }

        $pfad = Join-Path (Get-Zielordner $Ordner) ("terminplaner2-kalender-{0}.json" -f (Get-Date -Format 'yyyyMMdd-HHmm'))
        Schreibe-Json $pfad $ausgabe
        Write-Host ''
        Write-Host "Fertig. Gespeichert: $pfad" -ForegroundColor Green
        Write-Host 'Ziehe diese Datei jetzt in Terminplaner2 (Schritt 3 "Kalender").'
    } catch {
        Write-Host ''
        Write-Host "Fehler: $($_.Exception.Message)" -ForegroundColor Red
    }
    if (-not $OhnePause) { [void](Read-Host 'Enter drücken zum Schließen') }
} @args

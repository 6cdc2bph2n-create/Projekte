# Terminplaner2 – Schritt "Senden"
# Legt die in Terminplaner2 geplanten Termine in deinem Outlook-Kalender an und lädt die Teilnehmer ein.
# Vorher prüft das Skript jeden Termin noch einmal gegen die aktuellen Kalender und lässt Konflikte aus.
# Das Ergebnis landet als JSON-Datei im Download-Ordner. Ein zweiter Lauf legt nichts doppelt an.
#
# Start: Rechtsklick > "Mit PowerShell ausführen" oder den ganzen Text in ein PowerShell-Fenster einfügen.
# Schalter: -Ja (ohne Rückfrage), -NurAnzeigen (nur prüfen, nichts anlegen), -Ordner <Pfad>
& {
    param([string]$Ordner, [switch]$Ja, [switch]$NurAnzeigen, [switch]$OhnePause)
#__GEMEINSAM__
    function Get-TransaktionsId([string]$Text) {
        $md5 = [Security.Cryptography.MD5]::Create()
        try { $hash = $md5.ComputeHash([Text.Encoding]::UTF8.GetBytes($Text)) } finally { $md5.Dispose() }
        return (New-Object Guid (, $hash)).ToString()
    }
    function Test-Ueberschneidung($Liste, [datetime]$Von, [datetime]$Bis) {
        foreach ($b in $Liste) { if ($b.Start -lt $Bis -and $Von -lt $b.Ende) { return $true } }
        return $false
    }

    try {
        $auftrag = @'
__DATEN__
'@ | ConvertFrom-Json

        Write-Host ''
        Write-Host 'Terminplaner2 – Einladungen senden' -ForegroundColor Cyan
        $termine = @($auftrag.Termine)
        $ziel = Get-Zielordner $Ordner
        $ergebnisPfad = Join-Path $ziel ("terminplaner2-ergebnis-{0}.json" -f $auftrag.LaufId)

        # Ergebnis eines früheren Laufs übernehmen
        $ergebnis = [ordered]@{}
        if (Test-Path $ergebnisPfad) {
            $alt = [IO.File]::ReadAllText($ergebnisPfad) | ConvertFrom-Json
            foreach ($e in @($alt.Ergebnisse)) { $ergebnis[[string]$e.Id] = $e }
            Write-Host "Früheren Lauf gefunden: $ergebnisPfad"
        }
        $speichern = {
            Schreibe-Json $ergebnisPfad ([ordered]@{
                _meta = [ordered]@{ laufId = $auftrag.LaufId; organisator = $ich.Email; erstellt = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss') }
                Ergebnisse = [object[]]@($ergebnis.Values)
            })
        }

        $ich = Verbinde-Graph $auftrag
        $puffer = [int]$auftrag.PufferMinuten
        foreach ($t in $termine) {
            $t | Add-Member -NotePropertyName StartZeit -NotePropertyValue (ConvertFrom-Kompakt $t.Start) -Force
            $t | Add-Member -NotePropertyName EndeZeit -NotePropertyValue ($t.StartZeit.AddMinutes([int]$t.Dauer)) -Force
        }
        $offen = @($termine | Where-Object { -not ($ergebnis.Contains([string]$_.Id) -and $ergebnis[[string]$_.Id].Status -eq 'GESENDET') })
        $schon = $termine.Count - $offen.Count
        if ($schon) { Write-Host "$schon Termine wurden bereits angelegt und werden übersprungen." }
        if (-not $offen.Count) { Write-Host 'Nichts mehr zu tun.' -ForegroundColor Green }
        else {
            # Erneute Prüfung gegen die aktuellen Kalender
            $von = ($offen | ForEach-Object { $_.StartZeit } | Measure-Object -Minimum).Minimum.Date
            $bis = ($offen | ForEach-Object { $_.EndeZeit } | Measure-Object -Maximum).Maximum.Date.AddDays(1)
            Write-Host 'Prüfe die Termine gegen die aktuellen Kalender ...'
            $fb = Get-FreiBelegt (@($offen | ForEach-Object { $_.Email }) + $ich.Email) $von $bis $auftrag.Zeitzone ([bool]$auftrag.VorlaeufigGiltAlsBelegt)
            $frei = New-Object System.Collections.Generic.List[object]
            foreach ($t in $offen) {
                $grund = @()
                if ($t.StartZeit -le (Get-Date)) { $grund += 'liegt in der Vergangenheit' }
                if ($t.StartZeit.DayOfWeek -in 'Saturday', 'Sunday') { $grund += 'Wochenende' }
                $e = ([string]$t.Email).ToLowerInvariant()
                if (-not $auftrag.Erzwingen) {
                    if (Test-Ueberschneidung $fb.Belegt[$ich.Email] $t.StartZeit.AddMinutes(-$puffer) $t.EndeZeit.AddMinutes($puffer)) { $grund += 'du bist belegt (inkl. Puffer)' }
                    if (-not $fb.Fehler.ContainsKey($e) -and (Test-Ueberschneidung $fb.Belegt[$e] $t.StartZeit $t.EndeZeit)) { $grund += 'Teilnehmer belegt' }
                }
                $zeile = '{0:ddd dd.MM.yyyy HH:mm}  {1,-28} {2}' -f $t.StartZeit, ("$($t.Vorname) $($t.Name)").Trim(), $t.Betreff
                if ($grund.Count) {
                    Write-Host "  KONFLIKT $zeile  ($($grund -join ', '))" -ForegroundColor Yellow
                    $ergebnis[[string]$t.Id] = [ordered]@{ Id = $t.Id; Status = 'KONFLIKT: ' + ($grund -join '; '); EventId = '' }
                } else {
                    Write-Host "  OK       $zeile"
                    $frei.Add($t)
                }
            }
            & $speichern
            Write-Host ''
            Write-Host ("{0} Termine frei, {1} mit Konflikt." -f $frei.Count, ($offen.Count - $frei.Count))
            if ($NurAnzeigen) { Write-Host 'Nur Anzeige (-NurAnzeigen): es wurde nichts angelegt.' }
            elseif ($frei.Count) {
                $los = $Ja
                if (-not $los) { $los = (Read-Host "$($frei.Count) Einladungen jetzt senden? (j/n)") -match '^[jJyY]' }
                if (-not $los) { Write-Host 'Abgebrochen, es wurde nichts angelegt.' }
                else {
                    $n = 0; $ok = 0
                    foreach ($t in $frei) {
                        $n++
                        $body = [ordered]@{
                            subject = [string]$t.Betreff
                            body = @{ contentType = 'text'; content = [string]$t.Text }
                            start = @{ dateTime = $t.StartZeit.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $auftrag.Zeitzone }
                            end   = @{ dateTime = $t.EndeZeit.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $auftrag.Zeitzone }
                            attendees = @(@{ emailAddress = @{ address = [string]$t.Email; name = ("$($t.Vorname) $($t.Name)").Trim() }; type = 'required' })
                            showAs = 'busy'
                            isReminderOn = $true
                            reminderMinutesBeforeStart = [int]$auftrag.ErinnerungMinuten
                            responseRequested = $true
                            allowNewTimeProposals = $true
                            transactionId = Get-TransaktionsId ("{0}|{1}|{2}" -f ([string]$t.Email).ToLowerInvariant(), $t.StartZeit.ToString('s'), $t.Betreff)
                        }
                        if ($auftrag.Kategorie) { $body.categories = @([string]$auftrag.Kategorie) }
                        if ($auftrag.TeamsBesprechung) { $body.isOnlineMeeting = $true; $body.onlineMeetingProvider = 'teamsForBusiness' }
                        try {
                            $antwort = Invoke-Graph POST '/me/events' $body
                            $ergebnis[[string]$t.Id] = [ordered]@{ Id = $t.Id; Status = 'GESENDET'; EventId = [string](Get-Wert $antwort 'id') }
                            $ok++
                            Write-Host ("  [{0}/{1}] gesendet: {2:dd.MM.yyyy HH:mm} {3} {4}" -f $n, $frei.Count, $t.StartZeit, $t.Vorname, $t.Name) -ForegroundColor Green
                        } catch {
                            $ergebnis[[string]$t.Id] = [ordered]@{ Id = $t.Id; Status = 'FEHLER: ' + $_.Exception.Message; EventId = '' }
                            Write-Host ("  [{0}/{1}] FEHLER: {2}" -f $n, $frei.Count, $_.Exception.Message) -ForegroundColor Red
                        }
                        & $speichern
                    }
                    Write-Host ''
                    Write-Host "$ok von $($frei.Count) Einladungen gesendet." -ForegroundColor Green
                }
            }
        }
        if (Test-Path $ergebnisPfad) {
            Write-Host "Ergebnis: $ergebnisPfad"
            Write-Host 'Ziehe diese Datei in Terminplaner2 (Schritt 5 "Senden"), damit die Vorschau den Stand zeigt.'
        }
    } catch {
        Write-Host ''
        Write-Host "Fehler: $($_.Exception.Message)" -ForegroundColor Red
    }
    if (-not $OhnePause) { [void](Read-Host 'Enter drücken zum Schließen') }
} @args

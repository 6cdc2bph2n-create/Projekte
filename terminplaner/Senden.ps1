<#
.SYNOPSIS
    Schritt 2: Legt die Termine aus der geprüften Vorschau-CSV an und verschickt die Einladungen.

.DESCRIPTION
    Verarbeitet alle Zeilen mit Aktion "senden", die ein Datum und eine Startzeit haben und
    noch keine EventId tragen. Vor dem Anlegen wird jede Zeile erneut gegen Frei/Belegt und
    die Regeln der Konfiguration geprüft (Kalender können sich seit der Vorschau geändert haben,
    Zeilen können von Hand geändert sein). Status und EventId werden nach jedem Termin in die
    CSV zurückgeschrieben. Ein zweiter Lauf überspringt bereits angelegte Termine.

.EXAMPLE
    .\Senden.ps1 -Vorschau .\ausgabe\vorschau_20270105_101500.csv -WhatIf

.EXAMPLE
    .\Senden.ps1 -Vorschau .\ausgabe\vorschau_20270105_101500.csv
#>
[CmdletBinding(SupportsShouldProcess, ConfirmImpact = 'Medium')]
param(
    [Parameter(Mandatory)][string]$Vorschau,
    [string]$Konfiguration,
    [switch]$OhnePruefung,
    [switch]$Erzwingen,
    [datetime]$Jetzt = (Get-Date)
)

$ErrorActionPreference = 'Stop'
foreach ($datei in 'Feiertage','Vorlagen','Konfiguration','CsvImport','Planer','Graph') {
    . (Join-Path (Join-Path $PSScriptRoot 'src') "$datei.ps1")
}

$Vorschau = (Resolve-Path -LiteralPath $Vorschau).ProviderPath
if (-not $Konfiguration) { $Konfiguration = [IO.Path]::ChangeExtension($Vorschau, '.config.json') }
$k = Import-TerminKonfiguration -Pfad $Konfiguration
$zeilen = Import-Vorschau -Pfad $Vorschau
$nurAnzeigen = [bool]$WhatIfPreference

# Zeilen auswählen und Zeitpunkte lesen
$auftrag = New-Object System.Collections.Generic.List[object]
foreach ($z in $zeilen) {
    if ($z.Aktion.ToLowerInvariant() -ne 'senden' -or $z.EventId) { continue }
    if (-not $z.Datum -and -not $z.Start) { continue }
    $d = ConvertTo-Datum $z.Datum
    $u = ConvertTo-Uhrzeit $z.Start
    if (-not $d -or $null -eq $u) { $z.Status = "FEHLER: Datum '$($z.Datum)' oder Start '$($z.Start)' unlesbar"; continue }
    if (-not (Test-EmailAdresse $z.Email)) { $z.Status = "FEHLER: ungültige E-Mail"; continue }
    $auftrag.Add([pscustomobject]@{ Zeile = $z; Start = $d.Add($u) })
}
$auftrag = @($auftrag | Sort-Object Start)
if ($auftrag.Count -eq 0) {
    Write-Host 'Keine Zeilen zum Senden (Aktion "senden", Datum und Start gesetzt, noch keine EventId).'
    if (-not $nurAnzeigen) { Export-Vorschau -Zeilen $zeilen -Pfad $Vorschau }
    return
}

if (-not ($OhnePruefung -and $nurAnzeigen)) {
    Write-Host 'Anmeldung bei Microsoft 365 ...'
    Connect-Terminplaner -Konfiguration $k
    $ich = Get-Ich
    Write-Host "Angemeldet als $($ich.Name) <$($ich.Email)>"
}

# Erneute Prüfung
if (-not $OhnePruefung) {
    $von = $auftrag[0].Start.Date
    $bis = $auftrag[-1].Start.Date.AddDays(1)
    $emails = @($ich.Email) + @($auftrag | ForEach-Object { $_.Zeile.Email })
    Write-Host "Prüfe Frei/Belegt von $($von.ToString('dd.MM.yyyy')) bis $($auftrag[-1].Start.ToString('dd.MM.yyyy')) ..."
    $fb = Get-FreiBelegt -Emails $emails -Von $von -Bis $bis -Zeitzone $k.Zeitzone -VorlaeufigGiltAlsBelegt $k.VorlaeufigGiltAlsBelegt
    $ctx = New-PlanungsKontext -Konfiguration $k -Belegt $fb.Belegt -OrganisatorEmail $ich.Email -Jetzt $Jetzt -OhneVerfuegbarkeit @($fb.Fehler.Keys)
    # Bereits angelegte Termine zählen für das Tageslimit mit
    foreach ($z in $zeilen) {
        if ($z.EventId) {
            $d = ConvertTo-Datum $z.Datum
            if ($d) { $s = Get-TagSchluessel $d; $ctx.Tage[$s] = [int]$ctx.Tage[$s] + 1 }
        }
    }
}

$gesendet = 0; $konflikte = 0; $fehler = 0
foreach ($a in $auftrag) {
    $z = $a.Zeile
    $beschreibung = "$($z.Vorname) $($z.Name) <$($z.Email)> am $($a.Start.ToString('dd.MM.yyyy HH:mm'))"

    if ($a.Start.DayOfWeek -eq [DayOfWeek]::Saturday -or $a.Start.DayOfWeek -eq [DayOfWeek]::Sunday) {
        $z.Status = 'KONFLIKT: Wochenende'; $konflikte++
        Write-Warning "$beschreibung`: Wochenende, wird nie angelegt."
        continue
    }
    if (-not $OhnePruefung) {
        $verstoesse = Test-TerminSlot -Kontext $ctx -Start $a.Start -Email $z.Email
        if ($verstoesse.Count -gt 0 -and -not $Erzwingen) {
            $z.Status = 'KONFLIKT: ' + ($verstoesse -join '; '); $konflikte++
            Write-Warning "$beschreibung`: $($verstoesse -join '; ')"
            continue
        }
        Add-GeplanterTermin -Kontext $ctx -Start $a.Start -Email $z.Email
    }

    $werte = Get-VorlagenWerte -Teilnehmer $z -Start $a.Start
    $betreff = if ($z.Betreff) { $z.Betreff } else { Expand-Vorlage -Vorlage $k.Betreff -Werte $werte }
    $text = Expand-Vorlage -Vorlage $k.Text -Werte $werte
    $body = New-TerminEventBody -Konfiguration $k -Teilnehmer $z -Start $a.Start -Betreff $betreff -Text $text

    if ($nurAnzeigen) {
        Write-Host "WhatIf: POST /me/events  ($beschreibung)" -ForegroundColor Cyan
        Write-Host ($body | ConvertTo-Json -Depth 10)
        continue
    }
    if (-not $PSCmdlet.ShouldProcess($beschreibung, 'Termin anlegen und Einladung senden')) { continue }
    try {
        $ev = New-TerminEvent -Body $body
        $z.EventId = $ev.Id
        $z.Betreff = $betreff
        $z.Status = 'GESENDET'
        $gesendet++
        Write-Host "Gesendet: $beschreibung"
    } catch {
        $z.Status = "FEHLER: $($_.Exception.Message)"
        $fehler++
        Write-Warning "$beschreibung`: $($_.Exception.Message)"
    }
    # Nach jedem Termin speichern, damit ein Abbruch keine Dubletten erzeugt
    Export-Vorschau -Zeilen $zeilen -Pfad $Vorschau
}

if (-not $nurAnzeigen) { Export-Vorschau -Zeilen $zeilen -Pfad $Vorschau }
Write-Host ''
Write-Host "Gesendet: $gesendet   Konflikte: $konflikte   Fehler: $fehler"
if (-not $nurAnzeigen) { Write-Host "Status steht in: $Vorschau" }
if ($konflikte -gt 0) {
    Write-Host 'Konflikt-Zeilen: Datum/Start in der CSV anpassen und Senden.ps1 erneut ausführen, oder -Erzwingen verwenden.'
}

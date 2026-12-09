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
foreach ($datei in 'Feiertage','Vorlagen','Konfiguration','CsvImport','Planer','Graph','Ablauf') {
    . (Join-Path (Join-Path $PSScriptRoot 'src') "$datei.ps1")
}

$Vorschau = (Resolve-Path -LiteralPath $Vorschau).ProviderPath
if (-not $Konfiguration) { $Konfiguration = [IO.Path]::ChangeExtension($Vorschau, '.config.json') }
$k = Import-TerminKonfiguration -Pfad $Konfiguration
$zeilen = Import-Vorschau -Pfad $Vorschau
$nurAnzeigen = [bool]$WhatIfPreference

$auftrag = Get-Sendeauftraege -Zeilen $zeilen
if ($auftrag.Count -eq 0) {
    Write-Host 'Keine Zeilen zum Senden (Aktion "senden", Datum und Start gesetzt, noch keine EventId).'
    if (-not $nurAnzeigen) { Export-Vorschau -Zeilen $zeilen -Pfad $Vorschau }
    return
}

$ich = $null
if (-not ($OhnePruefung -and $nurAnzeigen)) {
    Write-Host 'Anmeldung bei Microsoft 365 ...'
    Connect-Terminplaner -Konfiguration $k
    $ich = Get-Ich
    Write-Host "Angemeldet als $($ich.Name) <$($ich.Email)>"
}

# Erneute Prüfung gegen Kalender und Regeln
$pruefParam = @{ Konfiguration = $k; Auftraege = $auftrag; Zeilen = $zeilen; Jetzt = $Jetzt; Erzwingen = $Erzwingen }
if (-not $OhnePruefung) {
    Write-Host "Prüfe Frei/Belegt von $($auftrag[0].Start.ToString('dd.MM.yyyy')) bis $($auftrag[-1].Start.ToString('dd.MM.yyyy')) ..."
    $pruefParam.Quelle = Get-GraphQuelle
    $pruefParam.OrganisatorEmail = $ich.Email
}
$zulaessig = Test-Sendeauftraege @pruefParam
$konflikte = $auftrag.Count - $zulaessig.Count
foreach ($a in $auftrag) {
    if ($a.Zeile.Status -like 'KONFLIKT*') {
        Write-Warning "$($a.Zeile.Vorname) $($a.Zeile.Name) <$($a.Zeile.Email)> am $($a.Start.ToString('dd.MM.yyyy HH:mm')): $($a.Zeile.Status)"
    }
}

$gesendet = 0; $fehler = 0
foreach ($a in $zulaessig) {
    $z = $a.Zeile
    $beschreibung = "$($z.Vorname) $($z.Name) <$($z.Email)> am $($a.Start.ToString('dd.MM.yyyy HH:mm'))"

    if ($nurAnzeigen) {
        $ev = Get-TerminEventFuerZeile -Konfiguration $k -Zeile $z -Start $a.Start
        Write-Host "WhatIf: POST /me/events  ($beschreibung)" -ForegroundColor Cyan
        Write-Host ($ev.Body | ConvertTo-Json -Depth 10)
        continue
    }
    if (-not $PSCmdlet.ShouldProcess($beschreibung, 'Termin anlegen und Einladung senden')) { continue }
    if (Send-Vorschauzeile -Konfiguration $k -Zeile $z -Start $a.Start) {
        $gesendet++
        Write-Host "Gesendet: $beschreibung"
    } else {
        $fehler++
        Write-Warning "$beschreibung`: $($z.Status)"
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

<#
.SYNOPSIS
    Schritt 1: Sucht freie Termine für alle Teilnehmer und schreibt eine Vorschau-CSV.

.DESCRIPTION
    Liest die Konfiguration und die Teilnehmerliste, holt Frei/Belegt aus Microsoft 365
    (dein Kalender und die Kalender der Teilnehmer) und plant je Teilnehmer und Zeitraum
    einen Termin. Es wird nichts im Kalender angelegt. Die Vorschau prüfst du in Excel und
    gibst sie dann an Senden.ps1.

.EXAMPLE
    .\Planen.ps1 -Konfiguration .\config.json -Teilnehmer .\liste.csv

.EXAMPLE
    # Ohne Anmeldung, mit Belegt-Daten aus einer Datei (zum Ausprobieren)
    .\Planen.ps1 -Konfiguration .\beispiele\config.beispiel.json -Teilnehmer .\beispiele\teilnehmer.beispiel.csv `
                 -Offline -BelegtDatei .\beispiele\belegt.beispiel.json -OrganisatorEmail ich@firma.de
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Konfiguration,
    [Parameter(Mandatory)][string]$Teilnehmer,
    [string]$Ausgabe = (Join-Path $PSScriptRoot 'ausgabe'),
    [switch]$Offline,
    [string]$BelegtDatei,
    [string]$OrganisatorEmail,
    [datetime]$Jetzt = (Get-Date),
    [switch]$Oeffnen
)

$ErrorActionPreference = 'Stop'
foreach ($datei in 'Feiertage','Vorlagen','Konfiguration','CsvImport','Planer','Graph','Ablauf') {
    . (Join-Path (Join-Path $PSScriptRoot 'src') "$datei.ps1")
}

$k = Import-TerminKonfiguration -Pfad $Konfiguration
$zr = Get-PlanungsZeitraum -Konfiguration $k -Jetzt $Jetzt

# Organisator und Frei/Belegt-Quelle
if ($Offline) {
    if (-not $OrganisatorEmail) { $OrganisatorEmail = 'ich@offline.local' }
    $org = $OrganisatorEmail
    $quelle = Get-OfflineQuelle -Daten (Read-BelegtDatei -Pfad $BelegtDatei)
} else {
    Write-Host 'Anmeldung bei Microsoft 365 ...'
    Connect-Terminplaner -Konfiguration $k
    $ich = Get-Ich
    $org = $ich.Email
    Write-Host "Angemeldet als $($ich.Name) <$org>"
    $quelle = Get-GraphQuelle
}

$liste = Import-Teilnehmer -Pfad $Teilnehmer -EigeneEmail $org
Write-Host "$($liste.Count) Teilnehmer gelesen, $($zr.Perioden.Count) Zeitraum/Zeiträume."
Write-Host "Lese Frei/Belegt von $($zr.Von.ToString('dd.MM.yyyy')) bis $($zr.Bis.AddDays(-1).ToString('dd.MM.yyyy')) ..."

$plan = Invoke-Planung -Konfiguration $k -Teilnehmer $liste -OrganisatorEmail $org -Jetzt $Jetzt -Quelle $quelle
foreach ($e in $plan.Ohne) { Write-Warning "Frei/Belegt für $e nicht verfügbar ($($plan.Fehler[$e])). Es wird nur dein Kalender geprüft." }
$zeilen = $plan.Zeilen

$stempel = Get-Date -Format 'yyyyMMdd_HHmmss'
$csv = Join-Path $Ausgabe "vorschau_$stempel.csv"
Export-Vorschau -Zeilen $zeilen -Pfad $csv
$csv = (Resolve-Path -LiteralPath $csv).ProviderPath
Copy-Item -LiteralPath $Konfiguration -Destination ([IO.Path]::ChangeExtension($csv, '.config.json'))

$geplant = @($zeilen | Where-Object Status -eq 'GEPLANT')
$offen = @($zeilen | Where-Object Status -eq 'KEIN_SLOT')
Write-Host ''
Write-Host "Geplant: $($geplant.Count)   Ohne Termin: $($offen.Count)"
foreach ($z in $offen) { Write-Host "  KEIN_SLOT $($z.Periode)  $($z.Vorname) $($z.Name) <$($z.Email)>: $($z.Hinweis)" -ForegroundColor Yellow }
Write-Host ''
Write-Host "Vorschau: $csv"
Write-Host "Nächster Schritt: Vorschau prüfen, dann  .\Senden.ps1 -Vorschau `"$csv`""

if ($Oeffnen) { Invoke-Item -LiteralPath $csv }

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
foreach ($datei in 'Feiertage','Vorlagen','Konfiguration','CsvImport','Planer','Graph') {
    . (Join-Path (Join-Path $PSScriptRoot 'src') "$datei.ps1")
}

$k = Import-TerminKonfiguration -Pfad $Konfiguration
$perioden = Get-TerminPerioden -Konfiguration $k -Jetzt $Jetzt
if ($perioden.Count -eq 0) { throw 'Alle Zeiträume der Konfiguration liegen in der Vergangenheit.' }

# Organisator bestimmen
if ($Offline) {
    if (-not $OrganisatorEmail) { $OrganisatorEmail = 'ich@offline.local' }
    $org = $OrganisatorEmail
} else {
    Write-Host 'Anmeldung bei Microsoft 365 ...'
    Connect-Terminplaner -Konfiguration $k
    $ich = Get-Ich
    $org = $ich.Email
    Write-Host "Angemeldet als $($ich.Name) <$org>"
}

$liste = Import-Teilnehmer -Pfad $Teilnehmer -EigeneEmail $org
Write-Host "$($liste.Count) Teilnehmer gelesen, $($perioden.Count) Zeitraum/Zeiträume."

$von = $perioden[0].Von
if ($von -lt $Jetzt.Date) { $von = $Jetzt.Date }
$bis = $perioden[-1].Bis.AddDays(1)

# Frei/Belegt
$belegt = @{}
$ohne = @()
if ($Offline) {
    if ($BelegtDatei) {
        $roh = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $BelegtDatei).ProviderPath, [Text.Encoding]::UTF8) | ConvertFrom-Json
        foreach ($p in $roh.PSObject.Properties) {
            if ($p.Name -eq 'OhneVerfuegbarkeit') { $ohne = @($p.Value); continue }
            $belegt[$p.Name] = @($p.Value | ForEach-Object {
                [pscustomobject]@{ Start = (ConvertFrom-GraphZeit $_.Start); Ende = (ConvertFrom-GraphZeit $_.Ende) }
            })
        }
    }
} else {
    Write-Host "Lese Frei/Belegt von $($von.ToString('dd.MM.yyyy')) bis $($bis.AddDays(-1).ToString('dd.MM.yyyy')) ..."
    $fb = Get-FreiBelegt -Emails (@($org) + @($liste | ForEach-Object { $_.Email })) -Von $von -Bis $bis `
        -Zeitzone $k.Zeitzone -VorlaeufigGiltAlsBelegt $k.VorlaeufigGiltAlsBelegt
    if ($fb.Fehler.ContainsKey($org.ToLowerInvariant())) {
        throw "Dein eigener Kalender konnte nicht gelesen werden: $($fb.Fehler[$org.ToLowerInvariant()])"
    }
    $belegt = $fb.Belegt
    $ohne = @($fb.Fehler.Keys)
    foreach ($e in $ohne) { Write-Warning "Frei/Belegt für $e nicht verfügbar ($($fb.Fehler[$e])). Es wird nur dein Kalender geprüft." }
}

$ctx = New-PlanungsKontext -Konfiguration $k -Belegt $belegt -OrganisatorEmail $org -Jetzt $Jetzt -OhneVerfuegbarkeit $ohne
$zeilen = New-Terminplan -Kontext $ctx -Teilnehmer $liste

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

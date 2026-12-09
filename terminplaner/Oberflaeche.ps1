<#
.SYNOPSIS
    Startet die lokale Browser-Oberfläche des Terminplaners.

.DESCRIPTION
    Startet einen kleinen Webserver, der nur auf diesem Rechner erreichbar ist (http://localhost),
    und öffnet den Browser. Planung und Microsoft-365-Zugriff laufen über dieselben Module wie
    Planen.ps1 und Senden.ps1. Beenden mit dem Knopf "Beenden" in der Oberfläche oder Strg+C.

.PARAMETER Demo
    Ohne Microsoft 365 ausprobieren: Belegungen aus beispiele\belegt.beispiel.json,
    Senden wird nur simuliert.

.EXAMPLE
    .\Oberflaeche.ps1

.EXAMPLE
    .\Oberflaeche.ps1 -Demo
#>
[CmdletBinding()]
param(
    [int]$Port = 8765,
    [switch]$Demo,
    [string]$BelegtDatei = (Join-Path (Join-Path $PSScriptRoot 'beispiele') 'belegt.beispiel.json'),
    [switch]$KeinBrowser,
    [string]$Token
)

$ErrorActionPreference = 'Stop'
foreach ($datei in 'Feiertage','Vorlagen','Konfiguration','CsvImport','Planer','Graph','Ablauf','Api') {
    . (Join-Path (Join-Path $PSScriptRoot 'src') "$datei.ps1")
}

if (-not $Token) {
    $bytes = New-Object byte[] 24
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $Token = ([BitConverter]::ToString($bytes) -replace '-', '').ToLowerInvariant()
}

# Freien Port suchen
$listener = $null
for ($p = $Port; $p -le $Port + 10; $p++) {
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:$p/")
    try { $l.Start(); $listener = $l; $Port = $p; break }
    catch { $l.Close() }
}
if (-not $listener) { throw "Kein freier Port zwischen $Port und $($Port + 10) gefunden." }

$demoDaten = $null
if ($Demo) { $demoDaten = Read-BelegtDatei -Pfad $BelegtDatei }
$zustand = New-ApiZustand -Token $Token -Port $Port -WebOrdner (Join-Path $PSScriptRoot 'web') -Demo:$Demo -DemoDaten $demoDaten

$adresse = "http://localhost:$Port/?t=$Token"
Write-Host ''
Write-Host 'Terminplaner läuft.' -ForegroundColor Green
if ($Demo) { Write-Host 'DEMO-MODUS: keine Verbindung zu Microsoft 365, Senden wird nur simuliert.' -ForegroundColor Yellow }
Write-Host "Adresse: $adresse"
Write-Host 'Beenden: Knopf "Beenden" in der Oberfläche oder Strg+C in diesem Fenster.'
Write-Host ''
if (-not $KeinBrowser) { Start-Process $adresse }

function Send-Antwort {
    param($Kontext, [int]$Status, [byte[]]$Inhalt, [string]$Typ)
    $r = $Kontext.Response
    $r.StatusCode = $Status
    $r.ContentType = $Typ
    $r.Headers['X-Content-Type-Options'] = 'nosniff'
    $r.Headers['Cache-Control'] = 'no-store'
    $r.Headers['Content-Security-Policy'] = "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'"
    $r.ContentLength64 = $Inhalt.Length
    $r.OutputStream.Write($Inhalt, 0, $Inhalt.Length)
    $r.OutputStream.Close()
}

function Send-Json {
    param($Kontext, [int]$Status, $Daten)
    $json = $Daten | ConvertTo-Json -Depth 10 -Compress
    Send-Antwort -Kontext $Kontext -Status $Status -Inhalt ([Text.Encoding]::UTF8.GetBytes($json)) -Typ 'application/json; charset=utf-8'
}

try {
    while ($listener.IsListening -and -not $zustand.Beenden) {
        $aufgabe = $listener.GetContextAsync()
        while (-not $aufgabe.Wait(300)) { }   # kurz warten, damit Strg+C greift
        $ctx = $aufgabe.Result
        $anf = $ctx.Request
        $pfad = $anf.Url.AbsolutePath
        try {
            $kopf = @{}
            foreach ($n in $anf.Headers.AllKeys) { $kopf[$n] = $anf.Headers[$n] }
            $sperre = Test-AnfrageErlaubt -Zustand $zustand -Pfad $pfad -Kopf $kopf
            if ($sperre) { Send-Json $ctx $sperre.Status @{ fehler = $sperre.Meldung }; continue }

            if ($pfad -like '/api/*') {
                $leser = New-Object IO.StreamReader($anf.InputStream, [Text.Encoding]::UTF8)
                $body = $leser.ReadToEnd(); $leser.Close()
                Write-Verbose "$($anf.HttpMethod) $pfad"
                $erg = Invoke-ApiAnfrage -Zustand $zustand -Methode $anf.HttpMethod -Pfad $pfad -Body $body
                Send-Json $ctx $erg.Status $erg.Daten
                if ($erg.Status -ge 400) { Write-Warning "$pfad`: $($erg.Daten.fehler)" }
            } elseif ($anf.HttpMethod -eq 'GET') {
                $datei = Get-StatischeDatei -WebOrdner $zustand.WebOrdner -Pfad $pfad
                if ($datei) { Send-Antwort $ctx 200 ([IO.File]::ReadAllBytes($datei.Pfad)) $datei.Typ }
                else { Send-Json $ctx 404 @{ fehler = 'Nicht gefunden' } }
            } else {
                Send-Json $ctx 405 @{ fehler = 'Methode nicht erlaubt' }
            }
        } catch {
            Write-Warning "Fehler bei $pfad`: $($_.Exception.Message)"
            try { Send-Json $ctx 500 @{ fehler = $_.Exception.Message } } catch { }
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
    Write-Host 'Terminplaner beendet.'
}

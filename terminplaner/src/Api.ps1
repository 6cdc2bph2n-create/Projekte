# JSON-API und Zugriffsschutz der lokalen Oberfläche. Ohne HTTP testbar.

$script:MimeTypen = @{
    '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
    '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.ico' = 'image/x-icon'; '.json' = 'application/json; charset=utf-8'
}

function New-ApiZustand {
    param(
        [Parameter(Mandatory)][string]$Token,
        [Parameter(Mandatory)][int]$Port,
        [Parameter(Mandatory)][string]$WebOrdner,
        [switch]$Demo,
        [hashtable]$DemoDaten,
        [string]$DemoEmail = 'ich@firma.de'
    )
    $z = @{
        Token = $Token; Port = $Port; WebOrdner = $WebOrdner
        Demo = [bool]$Demo; Ich = $null; Beenden = $false
        Jetzt = { Get-Date }
        Quelle = Get-GraphQuelle
        Sender = { param($Body) New-TerminEvent -Body $Body }
        DemoEvents = New-Object System.Collections.Generic.List[object]
        DemoEmail = $DemoEmail
    }
    if ($Demo) {
        if (-not $DemoDaten) { $DemoDaten = ConvertFrom-BelegtObjekt $null }
        $z.Quelle = Get-OfflineQuelle -Daten $DemoDaten
        $liste = $z.DemoEvents
        $z.Sender = {
            param($Body)
            $liste.Add($Body)
            Start-Sleep -Milliseconds 150   # damit der Fortschritt sichtbar ist
            return [pscustomobject]@{ Id = "DEMO-$($liste.Count)" }
        }.GetNewClosure()
    }
    return $z
}

function Get-KopfWert {
    param([hashtable]$Kopf, [string]$Name)
    foreach ($k in $Kopf.Keys) { if ($k -ieq $Name) { return [string]$Kopf[$k] } }
    return $null
}

function Test-AnfrageErlaubt {
    <#
      Schutz gegen Zugriffe von außen und von fremden Webseiten:
      - Host muss localhost/127.0.0.1 mit dem eigenen Port sein (gegen DNS-Rebinding)
      - Origin, falls gesetzt, muss die eigene Adresse sein
      - API-Aufrufe brauchen das Sitzungstoken im Header X-Terminplaner-Token
      Liefert $null (erlaubt) oder @{ Status; Meldung }.
    #>
    param([Parameter(Mandatory)][hashtable]$Zustand, [Parameter(Mandatory)][string]$Pfad, [hashtable]$Kopf = @{})
    $erlaubt = @("localhost:$($Zustand.Port)", "127.0.0.1:$($Zustand.Port)")
    $hostWert = Get-KopfWert $Kopf 'Host'
    if (-not $hostWert -or $erlaubt -notcontains $hostWert.ToLowerInvariant()) {
        return @{ Status = 403; Meldung = 'Ungültiger Host' }
    }
    $origin = Get-KopfWert $Kopf 'Origin'
    if ($origin -and ($erlaubt | ForEach-Object { "http://$_" }) -notcontains $origin.ToLowerInvariant()) {
        return @{ Status = 403; Meldung = 'Ungültige Herkunft' }
    }
    if ($Pfad -like '/api/*') {
        $token = Get-KopfWert $Kopf 'X-Terminplaner-Token'
        if (-not $token -or $token -cne $Zustand.Token) {
            return @{ Status = 401; Meldung = 'Sitzungstoken fehlt oder ist falsch. Bitte die Adresse aus der Konsole öffnen.' }
        }
    }
    return $null
}

function Get-StatischeDatei {
    <# Liefert Pfad und MIME-Typ einer Datei aus dem Web-Ordner oder $null. #>
    param([Parameter(Mandatory)][string]$WebOrdner, [Parameter(Mandatory)][string]$Pfad)
    $rel = [Uri]::UnescapeDataString(($Pfad -split '\?')[0]).TrimStart('/')
    if (-not $rel) { $rel = 'index.html' }
    if ($rel -match '(^|[\\/])\.\.([\\/]|$)' -or $rel -match '[:*?"<>|]' -or [IO.Path]::IsPathRooted($rel)) { return $null }
    $basis = [IO.Path]::GetFullPath($WebOrdner).TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
    $voll = [IO.Path]::GetFullPath((Join-Path $basis $rel))
    if (-not $voll.StartsWith($basis, [StringComparison]::OrdinalIgnoreCase)) { return $null }
    if (-not (Test-Path -LiteralPath $voll -PathType Leaf)) { return $null }
    $typ = $script:MimeTypen[[IO.Path]::GetExtension($voll).ToLowerInvariant()]
    if (-not $typ) { $typ = 'application/octet-stream' }
    return @{ Pfad = $voll; Typ = $typ }
}

function ConvertTo-VorschauZeileObjekt {
    <# Bringt eine Zeile aus dem Browser in die Form der Vorschau (alle Spalten als Text). #>
    param($Roh)
    $o = [ordered]@{}
    foreach ($s in $script:VorschauSpalten) {
        $p = if ($Roh) { $Roh.PSObject.Properties[$s] } else { $null }
        $o[$s] = if ($p -and $null -ne $p.Value) { [string]$p.Value } else { '' }
    }
    return [pscustomobject]$o
}

function Get-ApiKonfiguration {
    param($Body)
    if (-not $Body -or -not $Body.konfiguration) { throw 'Konfiguration fehlt.' }
    return ConvertTo-TerminKonfiguration -Roh $Body.konfiguration
}

function Assert-Angemeldet {
    param([hashtable]$Zustand)
    if (-not $Zustand.Ich) { throw [System.UnauthorizedAccessException]::new('Nicht angemeldet. Bitte zuerst bei Microsoft 365 anmelden.') }
}

function Invoke-ApiAnfrage {
    <#
      Verarbeitet eine API-Anfrage. Body ist der JSON-Text der Anfrage.
      Liefert @{ Status = <HTTP-Code>; Daten = <Objekt für JSON> }.
    #>
    param(
        [Parameter(Mandatory)][hashtable]$Zustand,
        [Parameter(Mandatory)][string]$Methode,
        [Parameter(Mandatory)][string]$Pfad,
        [AllowEmptyString()][string]$Body = ''
    )
    $daten = $null
    if ($Body) {
        try { $daten = $Body | ConvertFrom-Json }
        catch { return @{ Status = 400; Daten = @{ fehler = 'Anfrage ist kein gültiges JSON.' } } }
    }
    $route = "$($Methode.ToUpperInvariant()) $(($Pfad -split '\?')[0])"
    try {
        switch ($route) {
            'GET /api/status' {
                return @{ Status = 200; Daten = @{
                    angemeldet = [bool]$Zustand.Ich; ich = $Zustand.Ich; demo = $Zustand.Demo
                    heute = (& $Zustand.Jetzt).ToString('yyyy-MM-dd')
                } }
            }
            'POST /api/anmelden' {
                if ($Zustand.Demo) {
                    $Zustand.Ich = [pscustomobject]@{ Name = 'Demo'; Email = $Zustand.DemoEmail }
                } else {
                    $k = [pscustomobject]@{ ClientId = $daten.clientId; TenantId = $daten.tenantId }
                    Connect-Terminplaner -Konfiguration $k
                    $Zustand.Ich = Get-Ich
                }
                return @{ Status = 200; Daten = @{ angemeldet = $true; ich = $Zustand.Ich } }
            }
            'POST /api/abmelden' {
                if (-not $Zustand.Demo -and (Get-Command Disconnect-MgGraph -ErrorAction SilentlyContinue)) {
                    Disconnect-MgGraph -ErrorAction SilentlyContinue | Out-Null
                }
                $Zustand.Ich = $null
                return @{ Status = 200; Daten = @{ angemeldet = $false } }
            }
            'POST /api/konfiguration/pruefen' {
                if (-not $daten -or -not $daten.konfiguration) { throw 'Konfiguration fehlt.' }
                $fehler = @(Test-TerminKonfiguration -Roh $daten.konfiguration)
                return @{ Status = 200; Daten = @{ ok = ($fehler.Count -eq 0); fehler = $fehler } }
            }
            'POST /api/teilnehmer' {
                if (-not $daten -or -not $daten.inhalt) { throw 'Dateiinhalt fehlt.' }
                $bytes = [Convert]::FromBase64String([string]$daten.inhalt)
                $eigene = if ($Zustand.Ich) { $Zustand.Ich.Email } else { $null }
                $warnungen = @()
                $liste = Import-Teilnehmer -Bytes $bytes -EigeneEmail $eigene -WarningVariable +warnungen -WarningAction SilentlyContinue
                return @{ Status = 200; Daten = @{ teilnehmer = @($liste); warnungen = @($warnungen | ForEach-Object { [string]$_ }) } }
            }
            'POST /api/planen' {
                Assert-Angemeldet $Zustand
                $k = Get-ApiKonfiguration $daten
                $tn = @($daten.teilnehmer | Where-Object { $_ } | ForEach-Object {
                    [pscustomobject]@{ Name = [string]$_.Name; Vorname = [string]$_.Vorname; Email = [string]$_.Email }
                })
                if ($tn.Count -eq 0) { throw 'Keine Teilnehmer übergeben.' }
                $plan = Invoke-Planung -Konfiguration $k -Teilnehmer $tn -OrganisatorEmail $Zustand.Ich.Email `
                    -Jetzt (& $Zustand.Jetzt) -Quelle $Zustand.Quelle
                $hinweise = @($plan.Ohne | ForEach-Object { "Frei/Belegt für $_ nicht verfügbar, nur dein Kalender wird geprüft." })
                return @{ Status = 200; Daten = @{ zeilen = @($plan.Zeilen); hinweise = $hinweise } }
            }
            'POST /api/pruefen' {
                Assert-Angemeldet $Zustand
                $k = Get-ApiKonfiguration $daten
                $zeilen = @($daten.zeilen | ForEach-Object { ConvertTo-VorschauZeileObjekt $_ })
                $auftrag = Get-Sendeauftraege -Zeilen $zeilen
                $ok = Test-Sendeauftraege -Konfiguration $k -Auftraege $auftrag -Zeilen $zeilen -OrganisatorEmail $Zustand.Ich.Email `
                    -Jetzt (& $Zustand.Jetzt) -Quelle $Zustand.Quelle -Erzwingen:([bool]$daten.erzwingen)
                return @{ Status = 200; Daten = @{ zeilen = $zeilen; zulaessig = @($ok).Count; geprueft = @($auftrag).Count } }
            }
            'POST /api/senden' {
                Assert-Angemeldet $Zustand
                $k = Get-ApiKonfiguration $daten
                $z = ConvertTo-VorschauZeileObjekt $daten.zeile
                if ($z.EventId) { return @{ Status = 200; Daten = @{ zeile = $z; uebersprungen = $true } } }
                $d = ConvertTo-Datum $z.Datum
                $u = ConvertTo-Uhrzeit $z.Start
                if (-not $d -or $null -eq $u) { throw "Datum '$($z.Datum)' oder Start '$($z.Start)' unlesbar." }
                $start = $d.Add($u)
                if ($start.DayOfWeek -eq [DayOfWeek]::Saturday -or $start.DayOfWeek -eq [DayOfWeek]::Sunday) {
                    $z.Status = 'KONFLIKT: Wochenende'
                } else {
                    $null = Send-Vorschauzeile -Konfiguration $k -Zeile $z -Start $start -Sender $Zustand.Sender
                }
                return @{ Status = 200; Daten = @{ zeile = $z; uebersprungen = $false } }
            }
            'POST /api/vorschau/import' {
                if (-not $daten -or -not $daten.inhalt) { throw 'Dateiinhalt fehlt.' }
                $zeilen = Import-Vorschau -Bytes ([Convert]::FromBase64String([string]$daten.inhalt))
                return @{ Status = 200; Daten = @{ zeilen = @($zeilen) } }
            }
            'POST /api/vorschau/export' {
                $zeilen = @($daten.zeilen | ForEach-Object { ConvertTo-VorschauZeileObjekt $_ })
                return @{ Status = 200; Daten = @{ csv = (ConvertTo-VorschauText -Zeilen $zeilen) } }
            }
            'POST /api/beenden' {
                $Zustand.Beenden = $true
                return @{ Status = 200; Daten = @{ beendet = $true } }
            }
            default {
                return @{ Status = 404; Daten = @{ fehler = "Unbekannte Anfrage: $route" } }
            }
        }
    } catch [System.UnauthorizedAccessException] {
        return @{ Status = 401; Daten = @{ fehler = $_.Exception.Message } }
    } catch {
        return @{ Status = 400; Daten = @{ fehler = $_.Exception.Message } }
    }
}

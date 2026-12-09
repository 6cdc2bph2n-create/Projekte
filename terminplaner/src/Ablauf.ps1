# Gemeinsamer Ablauf für Kommandozeile (Planen.ps1, Senden.ps1) und Oberfläche (Oberflaeche.ps1).
#
# Eine "Quelle" liefert Frei/Belegt: Scriptblock mit Parametern ($Emails, $Von, $Bis, $Konfiguration),
# Rückgabe @{ Belegt = @{ email -> Liste(Start, Ende) }; Fehler = @{ email -> Meldung } }.

function Get-GraphQuelle {
    return {
        param($Emails, $Von, $Bis, $Konfiguration)
        Get-FreiBelegt -Emails $Emails -Von $Von -Bis $Bis -Zeitzone $Konfiguration.Zeitzone `
            -VorlaeufigGiltAlsBelegt $Konfiguration.VorlaeufigGiltAlsBelegt
    }
}

function ConvertFrom-BelegtObjekt {
    <# Wandelt das JSON-Format der Belegt-Datei (Offline/Demo) in Belegt-Daten. #>
    param($Roh)
    $belegt = @{}
    $ohne = @()
    if ($null -ne $Roh) {
        foreach ($p in $Roh.PSObject.Properties) {
            if ($p.Name -eq 'OhneVerfuegbarkeit') { $ohne = @($p.Value | ForEach-Object { ([string]$_).ToLowerInvariant() }); continue }
            $belegt[$p.Name.ToLowerInvariant()] = @($p.Value | ForEach-Object {
                [pscustomobject]@{ Start = (ConvertFrom-GraphZeit $_.Start); Ende = (ConvertFrom-GraphZeit $_.Ende) }
            })
        }
    }
    return @{ Belegt = $belegt; Ohne = $ohne }
}

function Read-BelegtDatei {
    param([string]$Pfad)
    if (-not $Pfad) { return ConvertFrom-BelegtObjekt $null }
    $roh = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Pfad).ProviderPath, [Text.Encoding]::UTF8) | ConvertFrom-Json
    return ConvertFrom-BelegtObjekt $roh
}

function Get-OfflineQuelle {
    <# Quelle aus festen Belegt-Daten (Offline-Modus und Demo-Oberfläche). #>
    param([hashtable]$Daten)
    $d = $Daten
    return {
        param($Emails, $Von, $Bis, $Konfiguration)
        $belegt = @{}
        $fehler = @{}
        foreach ($e in $Emails) {
            $k = $e.ToLowerInvariant()
            if ($d.Ohne -contains $k) { $fehler[$k] = 'Frei/Belegt nicht verfügbar (Demo)'; continue }
            $belegt[$k] = @($d.Belegt[$k] | Where-Object { $_ -and $_.Start -lt $Bis -and $_.Ende -gt $Von })
        }
        return @{ Belegt = $belegt; Fehler = $fehler }
    }.GetNewClosure()
}

function Get-Verfuegbarkeit {
    <# Holt Frei/Belegt für Organisator und Teilnehmer. Wirft, wenn der eigene Kalender nicht lesbar ist. #>
    param(
        [Parameter(Mandatory)]$Konfiguration,
        [Parameter(Mandatory)][string]$OrganisatorEmail,
        [string[]]$Emails = @(),
        [Parameter(Mandatory)][datetime]$Von,
        [Parameter(Mandatory)][datetime]$Bis,
        [Parameter(Mandatory)][scriptblock]$Quelle
    )
    $alle = @($OrganisatorEmail) + @($Emails)
    $fb = & $Quelle $alle $Von $Bis $Konfiguration
    $org = $OrganisatorEmail.ToLowerInvariant()
    if ($fb.Fehler.ContainsKey($org)) {
        throw "Dein eigener Kalender konnte nicht gelesen werden: $($fb.Fehler[$org])"
    }
    return @{ Belegt = $fb.Belegt; Fehler = $fb.Fehler; Ohne = @($fb.Fehler.Keys) }
}

function Get-PlanungsZeitraum {
    param([Parameter(Mandatory)]$Konfiguration, [Parameter(Mandatory)][datetime]$Jetzt)
    $perioden = Get-TerminPerioden -Konfiguration $Konfiguration -Jetzt $Jetzt
    if ($perioden.Count -eq 0) { throw 'Alle Zeiträume der Konfiguration liegen in der Vergangenheit.' }
    $von = $perioden[0].Von
    if ($von -lt $Jetzt.Date) { $von = $Jetzt.Date }
    return @{ Perioden = $perioden; Von = $von; Bis = $perioden[-1].Bis.AddDays(1) }
}

function Invoke-Planung {
    <#
      Plant alle Termine. Liefert @{ Zeilen; Ohne (Adressen ohne Frei/Belegt); Fehler }.
    #>
    param(
        [Parameter(Mandatory)]$Konfiguration,
        [Parameter(Mandatory)][object[]]$Teilnehmer,
        [Parameter(Mandatory)][string]$OrganisatorEmail,
        [Parameter(Mandatory)][datetime]$Jetzt,
        [Parameter(Mandatory)][scriptblock]$Quelle
    )
    $zr = Get-PlanungsZeitraum -Konfiguration $Konfiguration -Jetzt $Jetzt
    $v = Get-Verfuegbarkeit -Konfiguration $Konfiguration -OrganisatorEmail $OrganisatorEmail `
        -Emails @($Teilnehmer | ForEach-Object { $_.Email }) -Von $zr.Von -Bis $zr.Bis -Quelle $Quelle
    $ctx = New-PlanungsKontext -Konfiguration $Konfiguration -Belegt $v.Belegt -OrganisatorEmail $OrganisatorEmail `
        -Jetzt $Jetzt -OhneVerfuegbarkeit $v.Ohne
    $zeilen = New-Terminplan -Kontext $ctx -Teilnehmer $Teilnehmer
    return @{ Zeilen = $zeilen; Ohne = $v.Ohne; Fehler = $v.Fehler; Von = $zr.Von; Bis = $zr.Bis }
}

function Get-Sendeauftraege {
    <#
      Wählt die Zeilen, die gesendet werden sollen (Aktion "senden", Datum und Start gesetzt, keine EventId).
      Unlesbare Zeilen bekommen Status FEHLER. Liefert Aufträge (Zeile, Start), nach Start sortiert.
    #>
    param([Parameter(Mandatory)][AllowEmptyCollection()][object[]]$Zeilen)
    $auftrag = New-Object System.Collections.Generic.List[object]
    foreach ($z in $Zeilen) {
        if (([string]$z.Aktion).ToLowerInvariant() -ne 'senden' -or $z.EventId) { continue }
        if (-not $z.Datum -and -not $z.Start) { continue }
        $d = ConvertTo-Datum $z.Datum
        $u = ConvertTo-Uhrzeit ([string]$z.Start)
        if (-not $d -or $null -eq $u) { $z.Status = "FEHLER: Datum '$($z.Datum)' oder Start '$($z.Start)' unlesbar"; continue }
        if (-not (Test-EmailAdresse $z.Email)) { $z.Status = 'FEHLER: ungültige E-Mail'; continue }
        $auftrag.Add([pscustomobject]@{ Zeile = $z; Start = $d.Add($u) })
    }
    return ,@($auftrag | Sort-Object Start)
}

function Test-Sendeauftraege {
    <#
      Prüft die Aufträge erneut gegen Kalender und Regeln. Zeilen mit Verstoß bekommen Status "KONFLIKT: ...".
      Wochenenden sind immer ein Konflikt, auch mit -Erzwingen. Liefert die zulässigen Aufträge.
      Ohne Quelle (-OhnePruefung) wird nur das Wochenende geprüft.
    #>
    param(
        [Parameter(Mandatory)]$Konfiguration,
        [Parameter(Mandatory)][AllowEmptyCollection()][object[]]$Auftraege,
        [Parameter(Mandatory)][AllowEmptyCollection()][object[]]$Zeilen,
        [string]$OrganisatorEmail,
        [Parameter(Mandatory)][datetime]$Jetzt,
        [scriptblock]$Quelle,
        [switch]$Erzwingen
    )
    $ok = New-Object System.Collections.Generic.List[object]
    if ($Auftraege.Count -eq 0) { return ,$ok.ToArray() }
    $ctx = $null
    if ($Quelle) {
        $v = Get-Verfuegbarkeit -Konfiguration $Konfiguration -OrganisatorEmail $OrganisatorEmail `
            -Emails @($Auftraege | ForEach-Object { $_.Zeile.Email }) -Von $Auftraege[0].Start.Date `
            -Bis $Auftraege[-1].Start.Date.AddDays(1) -Quelle $Quelle
        $ctx = New-PlanungsKontext -Konfiguration $Konfiguration -Belegt $v.Belegt -OrganisatorEmail $OrganisatorEmail `
            -Jetzt $Jetzt -OhneVerfuegbarkeit $v.Ohne
        # Bereits angelegte Termine zählen für das Tageslimit mit
        foreach ($z in $Zeilen) {
            if ($z.EventId) {
                $d = ConvertTo-Datum $z.Datum
                if ($d) { $s = Get-TagSchluessel $d; $ctx.Tage[$s] = [int]$ctx.Tage[$s] + 1 }
            }
        }
    }
    foreach ($a in $Auftraege) {
        $z = $a.Zeile
        if ($a.Start.DayOfWeek -eq [DayOfWeek]::Saturday -or $a.Start.DayOfWeek -eq [DayOfWeek]::Sunday) {
            $z.Status = 'KONFLIKT: Wochenende'
            continue
        }
        if ($ctx) {
            $verstoesse = Test-TerminSlot -Kontext $ctx -Start $a.Start -Email $z.Email
            if ($verstoesse.Count -gt 0 -and -not $Erzwingen) {
                $z.Status = 'KONFLIKT: ' + ($verstoesse -join '; ')
                continue
            }
            Add-GeplanterTermin -Kontext $ctx -Start $a.Start -Email $z.Email
        }
        if ([string]$z.Status -like 'KONFLIKT*' -or [string]$z.Status -like 'FEHLER*' -or [string]$z.Status -eq 'KEIN_SLOT') { $z.Status = 'GEPLANT' }
        $ok.Add($a)
    }
    return ,$ok.ToArray()
}

function Get-TerminEventFuerZeile {
    <# Baut Betreff, Text und Event-Body für eine Vorschauzeile. #>
    param([Parameter(Mandatory)]$Konfiguration, [Parameter(Mandatory)]$Zeile, [Parameter(Mandatory)][datetime]$Start)
    $werte = Get-VorlagenWerte -Teilnehmer $Zeile -Start $Start
    $betreff = if ($Zeile.Betreff) { [string]$Zeile.Betreff } else { Expand-Vorlage -Vorlage $Konfiguration.Betreff -Werte $werte }
    $text = Expand-Vorlage -Vorlage $Konfiguration.Text -Werte $werte
    $body = New-TerminEventBody -Konfiguration $Konfiguration -Teilnehmer $Zeile -Start $Start -Betreff $betreff -Text $text
    return @{ Betreff = $betreff; Text = $text; Body = $body }
}

function Send-Vorschauzeile {
    <#
      Legt den Termin einer Zeile an. Setzt EventId, Betreff und Status (GESENDET oder FEHLER: ...).
      Sender: Scriptblock ($Body) -> Objekt mit Id. Standard ist Microsoft Graph.
    #>
    param(
        [Parameter(Mandatory)]$Konfiguration,
        [Parameter(Mandatory)]$Zeile,
        [Parameter(Mandatory)][datetime]$Start,
        [scriptblock]$Sender = { param($Body) New-TerminEvent -Body $Body }
    )
    $ev = Get-TerminEventFuerZeile -Konfiguration $Konfiguration -Zeile $Zeile -Start $Start
    try {
        $erg = & $Sender $ev.Body
        $Zeile.EventId = [string]$erg.Id
        $Zeile.Betreff = $ev.Betreff
        $Zeile.Status = 'GESENDET'
        return $true
    } catch {
        $Zeile.Status = "FEHLER: $($_.Exception.Message)"
        return $false
    }
}

# Konfiguration laden, prüfen und in eine einheitliche Form bringen.

$script:WochentagAliase = @{
    'montag' = [DayOfWeek]::Monday;    'monday' = [DayOfWeek]::Monday;    'mo' = [DayOfWeek]::Monday
    'dienstag' = [DayOfWeek]::Tuesday; 'tuesday' = [DayOfWeek]::Tuesday; 'di' = [DayOfWeek]::Tuesday
    'mittwoch' = [DayOfWeek]::Wednesday; 'wednesday' = [DayOfWeek]::Wednesday; 'mi' = [DayOfWeek]::Wednesday
    'donnerstag' = [DayOfWeek]::Thursday; 'thursday' = [DayOfWeek]::Thursday; 'do' = [DayOfWeek]::Thursday
    'freitag' = [DayOfWeek]::Friday;   'friday' = [DayOfWeek]::Friday;   'fr' = [DayOfWeek]::Friday
    'samstag' = [DayOfWeek]::Saturday; 'saturday' = [DayOfWeek]::Saturday; 'sa' = [DayOfWeek]::Saturday
    'sonntag' = [DayOfWeek]::Sunday;   'sunday' = [DayOfWeek]::Sunday;   'so' = [DayOfWeek]::Sunday
}

function ConvertTo-Uhrzeit {
    param([string]$Text)
    if (-not $Text) { return $null }
    foreach ($f in @('hh\:mm', 'h\:mm', 'hh\:mm\:ss', 'h\:mm\:ss')) {
        $ts = [TimeSpan]::Zero
        if ([TimeSpan]::TryParseExact($Text.Trim(), $f, [Globalization.CultureInfo]::InvariantCulture, [ref]$ts)) { return $ts }
    }
    return $null
}

function ConvertTo-Datum {
    param($Text)
    if ($null -eq $Text) { return $null }
    if ($Text -is [datetime]) { return $Text.Date }
    $Text = [string]$Text
    if (-not $Text.Trim()) { return $null }
    $formate = [string[]]@('yyyy-MM-dd', 'dd.MM.yyyy', 'd.M.yyyy', 'dd.MM.yy', 'd.M.yy', 'yyyy-MM-ddTHH:mm:ss', 'dd.MM.yyyy HH:mm', 'dd.MM.yyyy HH:mm:ss')
    $d = [datetime]::MinValue
    if ([datetime]::TryParseExact($Text.Trim(), $formate, [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None, [ref]$d)) {
        return $d.Date
    }
    return $null
}

function Get-Eigenschaft {
    param($Objekt, [string]$Name, $Standard = $null)
    if ($null -eq $Objekt) { return $Standard }
    $p = $Objekt.PSObject.Properties[$Name]
    if ($null -eq $p -or $null -eq $p.Value) { return $Standard }
    return $p.Value
}

function ConvertTo-TerminKonfiguration {
    <#
      Wandelt das aus JSON gelesene Objekt in die interne Konfiguration um.
      Alle Fehler werden gesammelt und gemeinsam gemeldet.
    #>
    param([Parameter(Mandatory)]$Roh)

    $fehler = New-Object System.Collections.Generic.List[string]
    $k = [ordered]@{}

    # Modus und Zeitraum
    $modus = [string](Get-Eigenschaft $Roh 'Modus' '')
    switch -Regex ($modus) {
        '^einmalig$'  { $k.Modus = 'Einmalig' }
        '^monatlich$' { $k.Modus = 'Monatlich' }
        default       { $fehler.Add("Modus muss 'Einmalig' oder 'Monatlich' sein (ist: '$modus').") }
    }
    if ($k.Modus -eq 'Einmalig') {
        $e = Get-Eigenschaft $Roh 'Einmalig'
        $von = ConvertTo-Datum (Get-Eigenschaft $e 'Von')
        $bis = ConvertTo-Datum (Get-Eigenschaft $e 'Bis')
        if (-not $von) { $fehler.Add('Einmalig.Von fehlt oder ist kein Datum (yyyy-MM-dd).') }
        if (-not $bis) { $fehler.Add('Einmalig.Bis fehlt oder ist kein Datum (yyyy-MM-dd).') }
        if ($von -and $bis -and $bis -lt $von) { $fehler.Add('Einmalig.Bis liegt vor Einmalig.Von.') }
        $k.Von = $von; $k.Bis = $bis
    }
    if ($k.Modus -eq 'Monatlich') {
        $mo = Get-Eigenschaft $Roh 'Monatlich'
        $jahr = [int](Get-Eigenschaft $mo 'Jahr' 0)
        $startMonat = [int](Get-Eigenschaft $mo 'StartMonat' 1)
        $anzahl = [int](Get-Eigenschaft $mo 'AnzahlMonate' 12)
        if ($jahr -lt 2000 -or $jahr -gt 2100) { $fehler.Add('Monatlich.Jahr fehlt oder ist ungültig.') }
        if ($startMonat -lt 1 -or $startMonat -gt 12) { $fehler.Add('Monatlich.StartMonat muss zwischen 1 und 12 liegen.') }
        if ($anzahl -lt 1 -or $anzahl -gt 24) { $fehler.Add('Monatlich.AnzahlMonate muss zwischen 1 und 24 liegen.') }
        $k.Jahr = $jahr; $k.StartMonat = $startMonat; $k.AnzahlMonate = $anzahl
    }

    # Zahlen
    $k.DauerMinuten = [int](Get-Eigenschaft $Roh 'DauerMinuten' 0)
    $k.PufferMinuten = [int](Get-Eigenschaft $Roh 'PufferMinuten' 0)
    $k.MaxTermineProTag = [int](Get-Eigenschaft $Roh 'MaxTermineProTag' 0)
    $k.SlotRasterMinuten = [int](Get-Eigenschaft $Roh 'SlotRasterMinuten' 15)
    if ($k.DauerMinuten -le 0 -or $k.DauerMinuten -gt 480) { $fehler.Add('DauerMinuten muss zwischen 1 und 480 liegen.') }
    if ($k.PufferMinuten -lt 0) { $fehler.Add('PufferMinuten darf nicht negativ sein.') }
    if ($k.MaxTermineProTag -lt 0) { $fehler.Add('MaxTermineProTag darf nicht negativ sein (0 = unbegrenzt).') }
    if ($k.SlotRasterMinuten -lt 5 -or $k.SlotRasterMinuten -gt 120) { $fehler.Add('SlotRasterMinuten muss zwischen 5 und 120 liegen.') }

    # Wochentage
    $k.Wochentage = @{}
    $wt = Get-Eigenschaft $Roh 'Wochentage'
    if ($null -eq $wt -or @($wt.PSObject.Properties).Count -eq 0) {
        $fehler.Add('Wochentage: mindestens ein Wochentag mit FruehesterStart und SpaetesterStart ist nötig.')
    } else {
        foreach ($p in $wt.PSObject.Properties) {
            $schluessel = $p.Name.Trim().ToLowerInvariant()
            if (-not $script:WochentagAliase.ContainsKey($schluessel)) {
                $fehler.Add("Wochentage: '$($p.Name)' ist kein Wochentag."); continue
            }
            $tag = $script:WochentagAliase[$schluessel]
            if ($tag -eq [DayOfWeek]::Saturday -or $tag -eq [DayOfWeek]::Sunday) {
                $fehler.Add("Wochentage: '$($p.Name)' ist Wochenende. Termine am Wochenende sind nicht erlaubt."); continue
            }
            $frueh = ConvertTo-Uhrzeit ([string](Get-Eigenschaft $p.Value 'FruehesterStart'))
            $spaet = ConvertTo-Uhrzeit ([string](Get-Eigenschaft $p.Value 'SpaetesterStart'))
            if ($null -eq $frueh -or $null -eq $spaet) {
                $fehler.Add("Wochentage.$($p.Name): FruehesterStart und SpaetesterStart im Format HH:mm angeben."); continue
            }
            if ($spaet -lt $frueh) {
                $fehler.Add("Wochentage.$($p.Name): SpaetesterStart liegt vor FruehesterStart."); continue
            }
            if ($spaet.Add([TimeSpan]::FromMinutes($k.DauerMinuten)) -gt [TimeSpan]::FromHours(24)) {
                $fehler.Add("Wochentage.$($p.Name): Termin würde nach Mitternacht enden."); continue
            }
            $k.Wochentage[$tag] = [pscustomobject]@{ Frueh = $frueh; Spaet = $spaet }
        }
    }

    # Feiertage und Sperrtage
    $k.Bundesland = ([string](Get-Eigenschaft $Roh 'Bundesland' 'DE')).Trim().ToUpperInvariant()
    if ($script:Bundeslaender -notcontains $k.Bundesland) {
        $fehler.Add("Bundesland '$($k.Bundesland)' ist unbekannt. Erlaubt: $($script:Bundeslaender -join ', ')")
    }
    $k.Sperrtage = @{}
    foreach ($s in @(Get-Eigenschaft $Roh 'ZusaetzlicheSperrtage' @())) {
        $d = ConvertTo-Datum $s
        if ($d) { $k.Sperrtage[$d.ToString('yyyy-MM-dd')] = $true }
        else { $fehler.Add("ZusaetzlicheSperrtage: '$s' ist kein Datum (yyyy-MM-dd).") }
    }

    # Verteilung und Sonstiges
    $vert = [string](Get-Eigenschaft $Roh 'Verteilung' 'Gleichmaessig')
    switch -Regex ($vert) {
        '^gleichm(ae|ä)(ss|ß)ig$' { $k.Verteilung = 'Gleichmaessig' }
        '^fr(ue|ü)hestm(oe|ö)glich$' { $k.Verteilung = 'FruehestMoeglich' }
        default { $fehler.Add("Verteilung muss 'Gleichmaessig' oder 'FruehestMoeglich' sein (ist: '$vert').") }
    }
    $k.VorlaeufigGiltAlsBelegt = [bool](Get-Eigenschaft $Roh 'VorlaeufigGiltAlsBelegt' $true)
    $k.Zeitzone = [string](Get-Eigenschaft $Roh 'Zeitzone' 'W. Europe Standard Time')
    $k.TeamsBesprechung = [bool](Get-Eigenschaft $Roh 'TeamsBesprechung' $true)
    $k.Kategorie = [string](Get-Eigenschaft $Roh 'Kategorie' 'Terminplaner')
    $k.ErinnerungMinuten = [int](Get-Eigenschaft $Roh 'ErinnerungMinuten' 15)
    $k.ClientId = Get-Eigenschaft $Roh 'ClientId'
    $k.TenantId = Get-Eigenschaft $Roh 'TenantId'

    $k.Betreff = [string](Get-Eigenschaft $Roh 'Betreff' '')
    $k.Text = [string](Get-Eigenschaft $Roh 'Text' '')
    if (-not $k.Betreff.Trim()) { $fehler.Add('Betreff fehlt.') }
    foreach ($feld in 'Betreff','Text') {
        $u = Get-UnbekannteVariablen -Vorlage $k[$feld]
        if ($u.Count -gt 0) {
            $fehler.Add("${feld}: unbekannte Variable(n) $(($u | ForEach-Object { '{' + $_ + '}' }) -join ', '). Erlaubt: $(($script:VorlagenVariablen | ForEach-Object { '{' + $_ + '}' }) -join ', ')")
        }
    }

    if ($fehler.Count -gt 0) {
        throw ("Konfiguration ist fehlerhaft:`n - " + ($fehler -join "`n - "))
    }
    return [pscustomobject]$k
}

function Test-TerminKonfiguration {
    <# Prüft eine Roh-Konfiguration und liefert die Fehler als Liste von @{ Feld; Meldung } (leer = gültig). #>
    param([Parameter(Mandatory)]$Roh)
    try {
        $null = ConvertTo-TerminKonfiguration -Roh $Roh
        return
    } catch {
        $text = $_.Exception.Message
        $zeilen = @($text -split "`n" | ForEach-Object { $_ -replace '^\s*-\s*', '' } | Where-Object { $_ -and $_ -notmatch '^Konfiguration ist fehlerhaft' })
        foreach ($z in $zeilen) {
            $feld = if ($z -match '^([A-Za-zÄÖÜäöü]+(\.[A-Za-zÄÖÜäöü]+)?)') { $Matches[1] } else { '' }
            [pscustomobject]@{ Feld = $feld; Meldung = $z }
        }
    }
}

function Import-TerminKonfiguration {
    param([Parameter(Mandatory)][string]$Pfad)
    if (-not (Test-Path -LiteralPath $Pfad)) { throw "Konfigurationsdatei nicht gefunden: $Pfad" }
    $text = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Pfad).ProviderPath, [Text.Encoding]::UTF8)
    try { $roh = $text | ConvertFrom-Json }
    catch { throw "Konfigurationsdatei ist kein gültiges JSON: $($_.Exception.Message)" }
    return ConvertTo-TerminKonfiguration -Roh $roh
}

function Get-TerminPerioden {
    <#
      Liefert die Planungszeiträume. Zeiträume, die vollständig vor $Jetzt liegen, entfallen.
    #>
    param(
        [Parameter(Mandatory)]$Konfiguration,
        [Parameter(Mandatory)][datetime]$Jetzt
    )
    $liste = New-Object System.Collections.Generic.List[object]
    if ($Konfiguration.Modus -eq 'Einmalig') {
        $liste.Add([pscustomobject]@{ Bezeichnung = 'Einmalig'; Von = $Konfiguration.Von; Bis = $Konfiguration.Bis })
    } else {
        $erster = New-Object DateTime $Konfiguration.Jahr, $Konfiguration.StartMonat, 1
        for ($i = 0; $i -lt $Konfiguration.AnzahlMonate; $i++) {
            $von = $erster.AddMonths($i)
            $bis = $von.AddMonths(1).AddDays(-1)
            $liste.Add([pscustomobject]@{ Bezeichnung = $von.ToString('yyyy-MM'); Von = $von; Bis = $bis })
        }
    }
    return ,@($liste | Where-Object { $_.Bis -ge $Jetzt.Date })
}

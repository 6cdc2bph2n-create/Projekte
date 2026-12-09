# Planungslogik ohne Abhängigkeit zu Microsoft Graph.
#
# Belegt-Daten: Hashtable  E-Mail (beliebige Schreibweise) -> Liste von Objekten mit Start und Ende (DateTime,
# lokale Zeit der konfigurierten Zeitzone).

function New-PlanungsKontext {
    param(
        [Parameter(Mandatory)]$Konfiguration,
        [Parameter(Mandatory)][hashtable]$Belegt,
        [Parameter(Mandatory)][string]$OrganisatorEmail,
        [Parameter(Mandatory)][datetime]$Jetzt,
        [string[]]$OhneVerfuegbarkeit = @()
    )
    $ctx = @{
        K         = $Konfiguration
        Org       = $OrganisatorEmail.ToLowerInvariant()
        Jetzt     = $Jetzt
        Index     = @{}
        Tage      = @{}
        Feiertage = @{}
        Jahre     = @{}
        Unbekannt = @{}
    }
    foreach ($e in $OhneVerfuegbarkeit) { if ($e) { $ctx.Unbekannt[$e.ToLowerInvariant()] = $true } }
    foreach ($email in @($Belegt.Keys)) {
        $liste = $Belegt[$email]
        if ($null -eq $liste) { continue }
        foreach ($iv in $liste) {
            Add-Belegung -Kontext $ctx -Email $email -Start $iv.Start -Ende $iv.Ende
        }
    }
    return $ctx
}

function Get-TagSchluessel { param([datetime]$Datum) return $Datum.ToString('yyyy-MM-dd') }

function Add-Belegung {
    param([hashtable]$Kontext, [string]$Email, [datetime]$Start, [datetime]$Ende)
    if ($Ende -le $Start) { return }
    $e = $Email.ToLowerInvariant()
    $tag = $Start.Date
    $letzter = $Ende.AddTicks(-1).Date
    while ($tag -le $letzter) {
        $s = "$e|$(Get-TagSchluessel $tag)"
        if (-not $Kontext.Index.ContainsKey($s)) { $Kontext.Index[$s] = New-Object System.Collections.Generic.List[object] }
        $Kontext.Index[$s].Add([pscustomobject]@{ Start = $Start; Ende = $Ende })
        $tag = $tag.AddDays(1)
    }
}

function Test-Frei {
    param([hashtable]$Kontext, [string]$Email, [datetime]$Start, [datetime]$Ende)
    $e = $Email.ToLowerInvariant()
    $tag = $Start.Date
    $letzter = $Ende.AddTicks(-1).Date
    while ($tag -le $letzter) {
        $liste = $Kontext.Index["$e|$(Get-TagSchluessel $tag)"]
        if ($liste) {
            foreach ($iv in $liste) {
                if ($iv.Start -lt $Ende -and $Start -lt $iv.Ende) { return $false }
            }
        }
        $tag = $tag.AddDays(1)
    }
    return $true
}

function Get-Sperrgrund {
    <# Liefert den Grund, warum an diesem Tag kein Termin stattfinden darf, sonst $null. #>
    param([hashtable]$Kontext, [datetime]$Datum)
    $d = $Datum.Date
    if ($d.DayOfWeek -eq [DayOfWeek]::Saturday -or $d.DayOfWeek -eq [DayOfWeek]::Sunday) { return 'Wochenende' }
    if (-not $Kontext.K.Wochentage.ContainsKey($d.DayOfWeek)) { return "$(Get-WochentagName $d) ist kein erlaubter Wochentag" }
    if (-not $Kontext.Jahre.ContainsKey($d.Year)) {
        foreach ($f in (Get-Feiertage -Jahr $d.Year -Bundesland $Kontext.K.Bundesland)) {
            $Kontext.Feiertage[(Get-TagSchluessel $f.Datum)] = $f.Name
        }
        $Kontext.Jahre[$d.Year] = $true
    }
    $s = Get-TagSchluessel $d
    if ($Kontext.Feiertage.ContainsKey($s)) { return "Feiertag ($($Kontext.Feiertage[$s]))" }
    if ($Kontext.K.Sperrtage.ContainsKey($s)) { return 'Sperrtag' }
    return $null
}

function Test-TerminSlot {
    <#
      Prüft einen Termin gegen alle Regeln. Liefert eine Liste von Verstößen (leer = Termin ist zulässig).
    #>
    param(
        [Parameter(Mandatory)][hashtable]$Kontext,
        [Parameter(Mandatory)][datetime]$Start,
        [Parameter(Mandatory)][string]$Email
    )
    $k = $Kontext.K
    $ende = $Start.AddMinutes($k.DauerMinuten)
    $verstoesse = New-Object System.Collections.Generic.List[string]

    if ($Start -le $Kontext.Jetzt) { $verstoesse.Add('Termin liegt in der Vergangenheit') }
    $grund = Get-Sperrgrund -Kontext $Kontext -Datum $Start
    if ($grund) { $verstoesse.Add($grund) }
    else {
        $fenster = $k.Wochentage[$Start.DayOfWeek]
        $uhr = $Start.TimeOfDay
        if ($uhr -lt $fenster.Frueh -or $uhr -gt $fenster.Spaet) {
            $verstoesse.Add("Start außerhalb $($fenster.Frueh.ToString('hh\:mm'))–$($fenster.Spaet.ToString('hh\:mm'))")
        }
    }
    if ($k.MaxTermineProTag -gt 0) {
        $n = [int]$Kontext.Tage[(Get-TagSchluessel $Start)]
        if ($n -ge $k.MaxTermineProTag) { $verstoesse.Add("Tageslimit von $($k.MaxTermineProTag) Terminen erreicht") }
    }
    $puffer = [TimeSpan]::FromMinutes($k.PufferMinuten)
    if (-not (Test-Frei -Kontext $Kontext -Email $Kontext.Org -Start ($Start - $puffer) -Ende ($ende + $puffer))) {
        $verstoesse.Add('Organisator belegt (inkl. Puffer)')
    }
    if (-not $Kontext.Unbekannt.ContainsKey($Email.ToLowerInvariant())) {
        if (-not (Test-Frei -Kontext $Kontext -Email $Email -Start $Start -Ende $ende)) {
            $verstoesse.Add('Teilnehmer belegt')
        }
    }
    return ,$verstoesse.ToArray()
}

function Add-GeplanterTermin {
    param([hashtable]$Kontext, [datetime]$Start, [string]$Email)
    $ende = $Start.AddMinutes($Kontext.K.DauerMinuten)
    Add-Belegung -Kontext $Kontext -Email $Kontext.Org -Start $Start -Ende $ende
    if ($Email.ToLowerInvariant() -ne $Kontext.Org) {
        Add-Belegung -Kontext $Kontext -Email $Email -Start $Start -Ende $ende
    }
    $s = Get-TagSchluessel $Start
    $Kontext.Tage[$s] = [int]$Kontext.Tage[$s] + 1
}

function New-VorschauZeile {
    param($Teilnehmer, [string]$Periode, $Start, $Konfiguration, [string]$Status, [string]$Hinweis)
    $z = [ordered]@{
        Aktion = 'senden'; Status = $Status; Periode = $Periode
        Datum = ''; Wochentag = ''; Start = ''; Ende = ''
        Vorname = $Teilnehmer.Vorname; Name = $Teilnehmer.Name; Email = $Teilnehmer.Email
        Betreff = ''; Hinweis = $Hinweis; EventId = ''
    }
    if ($Start) {
        $ende = ([datetime]$Start).AddMinutes($Konfiguration.DauerMinuten)
        $z.Datum = $Start.ToString('dd.MM.yyyy')
        $z.Wochentag = Get-WochentagName $Start
        $z.Start = $Start.ToString('HH:mm')
        $z.Ende = $ende.ToString('HH:mm')
        $z.Betreff = Expand-Vorlage -Vorlage $Konfiguration.Betreff -Werte (Get-VorlagenWerte -Teilnehmer $Teilnehmer -Start $Start)
    } else {
        $z.Aktion = 'weglassen'
    }
    return [pscustomobject]$z
}

function New-Terminplan {
    <#
      Plant für jeden Teilnehmer und jeden Zeitraum einen Termin.
      Liefert Vorschauzeilen (Status GEPLANT oder KEIN_SLOT).
    #>
    param(
        [Parameter(Mandatory)][hashtable]$Kontext,
        [Parameter(Mandatory)][object[]]$Teilnehmer
    )
    $k = $Kontext.K
    $raster = [TimeSpan]::FromMinutes($k.SlotRasterMinuten)
    $puffer = [TimeSpan]::FromMinutes($k.PufferMinuten)
    $dauer = [TimeSpan]::FromMinutes($k.DauerMinuten)
    $zeilen = New-Object System.Collections.Generic.List[object]

    foreach ($periode in (Get-TerminPerioden -Konfiguration $k -Jetzt $Kontext.Jetzt)) {
        # Erlaubte Tage im Zeitraum
        $tage = New-Object System.Collections.Generic.List[datetime]
        $tag = if ($periode.Von -lt $Kontext.Jetzt.Date) { $Kontext.Jetzt.Date } else { $periode.Von }
        while ($tag -le $periode.Bis) {
            if (-not (Get-Sperrgrund -Kontext $Kontext -Datum $tag)) { $tage.Add($tag) }
            $tag = $tag.AddDays(1)
        }

        foreach ($t in $Teilnehmer) {
            $unbekannt = $Kontext.Unbekannt.ContainsKey($t.Email.ToLowerInvariant())
            $hinweis = if ($unbekannt) { 'Frei/Belegt des Teilnehmers nicht verfügbar, nur eigener Kalender geprüft' } else { '' }

            if ($tage.Count -eq 0) {
                $zeilen.Add((New-VorschauZeile -Teilnehmer $t -Periode $periode.Bezeichnung -Konfiguration $k -Status 'KEIN_SLOT' `
                    -Hinweis 'Keine erlaubten Tage im Zeitraum (Wochentage, Feiertage, Sperrtage, Vergangenheit)'))
                continue
            }

            $reihenfolge = if ($k.Verteilung -eq 'Gleichmaessig') {
                $tage | Sort-Object @{ Expression = { [int]$Kontext.Tage[(Get-TagSchluessel $_)] } }, @{ Expression = { $_ } }
            } else { $tage }

            $gefunden = $null
            $zLimit = 0; $zOrg = 0; $zTn = 0
            foreach ($d in $reihenfolge) {
                if ($k.MaxTermineProTag -gt 0 -and [int]$Kontext.Tage[(Get-TagSchluessel $d)] -ge $k.MaxTermineProTag) { $zLimit++; continue }
                $fenster = $k.Wochentage[$d.DayOfWeek]
                for ($uhr = $fenster.Frueh; $uhr -le $fenster.Spaet; $uhr = $uhr.Add($raster)) {
                    $s = $d.Add($uhr)
                    if ($s -le $Kontext.Jetzt) { continue }
                    $e = $s.Add($dauer)
                    if (-not (Test-Frei -Kontext $Kontext -Email $Kontext.Org -Start ($s - $puffer) -Ende ($e + $puffer))) { $zOrg++; continue }
                    if (-not $unbekannt -and -not (Test-Frei -Kontext $Kontext -Email $t.Email -Start $s -Ende $e)) { $zTn++; continue }
                    $gefunden = $s; break
                }
                if ($gefunden) { break }
            }

            if ($gefunden) {
                Add-GeplanterTermin -Kontext $Kontext -Start $gefunden -Email $t.Email
                $zeilen.Add((New-VorschauZeile -Teilnehmer $t -Periode $periode.Bezeichnung -Start $gefunden -Konfiguration $k -Status 'GEPLANT' -Hinweis $hinweis))
            } else {
                $teile = @()
                if ($zOrg) { $teile += "$zOrg Slots Organisator belegt" }
                if ($zTn) { $teile += "$zTn Slots Teilnehmer belegt" }
                if ($zLimit) { $teile += "$zLimit Tage am Tageslimit" }
                $grund = 'Kein gemeinsamer freier Slot'
                if ($teile) { $grund += ': ' + ($teile -join ', ') }
                if ($hinweis) { $grund += ". $hinweis" }
                $zeilen.Add((New-VorschauZeile -Teilnehmer $t -Periode $periode.Bezeichnung -Konfiguration $k -Status 'KEIN_SLOT' -Hinweis $grund))
            }
        }
    }
    return ,$zeilen.ToArray()
}

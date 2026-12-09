# Gesetzliche Feiertage in Deutschland, offline berechnet.

$script:Bundeslaender = @('BW','BY','BE','BB','HB','HH','HE','MV','NI','NW','RP','SL','SN','ST','SH','TH','DE')

function Get-Ostersonntag {
    param([Parameter(Mandatory)][int]$Jahr)
    # Anonymer gregorianischer Algorithmus (Meeus/Jones/Butcher)
    $a = $Jahr % 19
    $b = [math]::Floor($Jahr / 100)
    $c = $Jahr % 100
    $d = [math]::Floor($b / 4)
    $e = $b % 4
    $f = [math]::Floor(($b + 8) / 25)
    $g = [math]::Floor(($b - $f + 1) / 3)
    $h = (19 * $a + $b - $d - $g + 15) % 30
    $i = [math]::Floor($c / 4)
    $k = $c % 4
    $l = (32 + 2 * $e + 2 * $i - $h - $k) % 7
    $m = [math]::Floor(($a + 11 * $h + 22 * $l) / 451)
    $monat = [math]::Floor(($h + $l - 7 * $m + 114) / 31)
    $tag = (($h + $l - 7 * $m + 114) % 31) + 1
    return New-Object DateTime ([int]$Jahr), ([int]$monat), ([int]$tag)
}

function Get-Feiertage {
    <#
      Liefert die gesetzlichen Feiertage eines Jahres für ein Bundesland.
      Bundesland 'DE' liefert nur die bundesweiten Feiertage.
      Feiertage, die nur in einzelnen Gemeinden gelten (z. B. Mariä Himmelfahrt
      in Teilen Bayerns, Fronleichnam in Teilen Sachsens und Thüringens,
      Augsburger Friedensfest), sind nicht enthalten.
    #>
    param(
        [Parameter(Mandatory)][int]$Jahr,
        [Parameter(Mandatory)][string]$Bundesland
    )
    $land = $Bundesland.ToUpperInvariant()
    if ($script:Bundeslaender -notcontains $land) {
        throw "Unbekanntes Bundesland '$Bundesland'. Erlaubt: $($script:Bundeslaender -join ', ')"
    }

    $ostern = Get-Ostersonntag -Jahr $Jahr
    $liste = New-Object System.Collections.Generic.List[object]
    $neu = { param($datum, $name) $liste.Add([pscustomobject]@{ Datum = $datum.Date; Name = $name }) }
    $fest = { param($m, $t) New-Object DateTime $Jahr, $m, $t }

    # Bundesweit
    & $neu (& $fest 1 1)   'Neujahr'
    & $neu ($ostern.AddDays(-2)) 'Karfreitag'
    & $neu ($ostern.AddDays(1))  'Ostermontag'
    & $neu (& $fest 5 1)   'Tag der Arbeit'
    & $neu ($ostern.AddDays(39)) 'Christi Himmelfahrt'
    & $neu ($ostern.AddDays(50)) 'Pfingstmontag'
    & $neu (& $fest 10 3)  'Tag der Deutschen Einheit'
    & $neu (& $fest 12 25) '1. Weihnachtstag'
    & $neu (& $fest 12 26) '2. Weihnachtstag'

    # Länder
    if ($land -in 'BW','BY','ST') { & $neu (& $fest 1 6) 'Heilige Drei Könige' }
    if ($land -eq 'BE' -and $Jahr -ge 2019) { & $neu (& $fest 3 8) 'Internationaler Frauentag' }
    if ($land -eq 'MV' -and $Jahr -ge 2023) { & $neu (& $fest 3 8) 'Internationaler Frauentag' }
    if ($land -in 'BB') {
        & $neu $ostern 'Ostersonntag'
        & $neu ($ostern.AddDays(49)) 'Pfingstsonntag'
    }
    if ($land -in 'BW','BY','HE','NW','RP','SL') { & $neu ($ostern.AddDays(60)) 'Fronleichnam' }
    if ($land -eq 'SL') { & $neu (& $fest 8 15) 'Mariä Himmelfahrt' }
    if ($land -eq 'TH' -and $Jahr -ge 2019) { & $neu (& $fest 9 20) 'Weltkindertag' }
    if ($land -in 'BB','MV','SN','ST','TH' -or ($land -in 'HB','HH','NI','SH' -and $Jahr -ge 2018)) {
        & $neu (& $fest 10 31) 'Reformationstag'
    }
    if ($land -in 'BW','BY','NW','RP','SL') { & $neu (& $fest 11 1) 'Allerheiligen' }
    if ($land -eq 'SN') {
        # Mittwoch vor dem 23. November
        $d = & $fest 11 22
        while ($d.DayOfWeek -ne [DayOfWeek]::Wednesday) { $d = $d.AddDays(-1) }
        & $neu $d 'Buß- und Bettag'
    }

    return @($liste | Sort-Object Datum)
}

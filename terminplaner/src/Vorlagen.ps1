# Platzhalter in Betreff und Text ersetzen.

$script:MonatsNamen = @('Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember')
$script:WochentagsNamen = @{
    Monday = 'Montag'; Tuesday = 'Dienstag'; Wednesday = 'Mittwoch'; Thursday = 'Donnerstag'
    Friday = 'Freitag'; Saturday = 'Samstag'; Sunday = 'Sonntag'
}
$script:VorlagenVariablen = @('Monat','MonatZahl','Jahr','Datum','Uhrzeit','Wochentag','Vorname','Name','Email')

function Get-WochentagName {
    param([Parameter(Mandatory)][datetime]$Datum)
    return $script:WochentagsNamen[$Datum.DayOfWeek.ToString()]
}

function Get-VorlagenWerte {
    param(
        [Parameter(Mandatory)]$Teilnehmer,
        [Parameter(Mandatory)][datetime]$Start
    )
    return @{
        Monat     = $script:MonatsNamen[$Start.Month - 1]
        MonatZahl = $Start.ToString('MM')
        Jahr      = $Start.ToString('yyyy')
        Datum     = $Start.ToString('dd.MM.yyyy')
        Uhrzeit   = $Start.ToString('HH:mm')
        Wochentag = Get-WochentagName -Datum $Start
        Vorname   = [string]$Teilnehmer.Vorname
        Name      = [string]$Teilnehmer.Name
        Email     = [string]$Teilnehmer.Email
    }
}

function Get-UnbekannteVariablen {
    param([AllowEmptyString()][string]$Vorlage)
    if (-not $Vorlage) { return @() }
    $treffer = [regex]::Matches($Vorlage, '\{([^{}]*)\}')
    $unbekannt = @()
    foreach ($t in $treffer) {
        $name = $t.Groups[1].Value
        if ($script:VorlagenVariablen -notcontains $name) { $unbekannt += $name }
    }
    return $unbekannt
}

function Expand-Vorlage {
    param(
        [AllowEmptyString()][string]$Vorlage,
        [Parameter(Mandatory)][hashtable]$Werte
    )
    if (-not $Vorlage) { return '' }
    $unbekannt = Get-UnbekannteVariablen -Vorlage $Vorlage
    if ($unbekannt.Count -gt 0) {
        throw "Unbekannte Variable(n) in Vorlage: $(($unbekannt | ForEach-Object { '{' + $_ + '}' }) -join ', '). Erlaubt: $(($script:VorlagenVariablen | ForEach-Object { '{' + $_ + '}' }) -join ', ')"
    }
    return [regex]::Replace($Vorlage, '\{([^{}]*)\}', {
        param($m)
        $schluessel = $m.Groups[1].Value
        return [string]$Werte[$schluessel]
    }.GetNewClosure())
}

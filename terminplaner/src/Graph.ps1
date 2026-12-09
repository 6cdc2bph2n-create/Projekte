# Zugriff auf Microsoft Graph (Anmeldung, Frei/Belegt, Termine anlegen).

$script:GraphBasis = 'https://graph.microsoft.com/v1.0'
$script:MaxPostfaecherProAbfrage = 20     # Grenze von getSchedule
$script:MaxTageProAbfrage = 31            # getSchedule erlaubt weniger als 62 Tage
$script:MaxVersuche = 5

function Connect-Terminplaner {
    param([Parameter(Mandatory)]$Konfiguration)
    if (-not (Get-Command Connect-MgGraph -ErrorAction SilentlyContinue)) {
        Import-Module Microsoft.Graph.Authentication -ErrorAction SilentlyContinue
    }
    if (-not (Get-Command Connect-MgGraph -ErrorAction SilentlyContinue)) {
        throw "Das Modul 'Microsoft.Graph.Authentication' fehlt. Installieren mit: Install-Module Microsoft.Graph.Authentication -Scope CurrentUser"
    }
    $param = @{ Scopes = @('Calendars.ReadWrite', 'User.Read') }
    if ($Konfiguration.ClientId) { $param.ClientId = [string]$Konfiguration.ClientId }
    if ($Konfiguration.TenantId) { $param.TenantId = [string]$Konfiguration.TenantId }
    if ((Get-Command Connect-MgGraph).Parameters.ContainsKey('NoWelcome')) { $param.NoWelcome = $true }
    Connect-MgGraph @param | Out-Null
}

function Get-HttpStatus {
    param($Fehler)
    $ex = $Fehler.Exception
    while ($ex) {
        $r = $null
        try { $r = $ex.Response } catch { }
        if ($r -and $r.StatusCode) { return [int]$r.StatusCode }
        $ex = $ex.InnerException
    }
    $text = [string]$Fehler
    if ($text -match '\b(429|503|504)\b') { return [int]$Matches[1] }
    if ($text -match 'TooManyRequests') { return 429 }
    if ($text -match 'ServiceUnavailable') { return 503 }
    return 0
}

function Get-RetryAfterSekunden {
    param($Fehler, [int]$Versuch)
    try {
        $h = $Fehler.Exception.Response.Headers
        if ($h.RetryAfter -and $h.RetryAfter.Delta) { return [int][math]::Ceiling($h.RetryAfter.Delta.TotalSeconds) }
        $werte = $null
        if ($h.TryGetValues('Retry-After', [ref]$werte)) { return [int]($werte | Select-Object -First 1) }
    } catch { }
    return [int][math]::Pow(2, $Versuch)
}

function Invoke-GraphAnfrage {
    param(
        [Parameter(Mandatory)][string]$Methode,
        [Parameter(Mandatory)][string]$Pfad,
        $Body,
        [hashtable]$Header = @{}
    )
    $uri = if ($Pfad -match '^https://') { $Pfad } else { "$script:GraphBasis$Pfad" }
    $param = @{ Method = $Methode; Uri = $uri; Headers = $Header }
    if ($null -ne $Body) {
        $param.Body = ($Body | ConvertTo-Json -Depth 10 -Compress)
        $param.ContentType = 'application/json; charset=utf-8'
    }
    for ($versuch = 1; ; $versuch++) {
        try {
            return Invoke-MgGraphRequest @param
        } catch {
            $status = Get-HttpStatus $_
            if ($status -in 429, 503, 504 -and $versuch -lt $script:MaxVersuche) {
                $warten = Get-RetryAfterSekunden $_ $versuch
                Write-Warning "Graph meldet $status, neuer Versuch in $warten s ($versuch/$($script:MaxVersuche - 1))."
                Start-Sleep -Seconds $warten
                continue
            }
            throw
        }
    }
}

function Get-Wert {
    # Liest einen Schlüssel aus Hashtable oder PSObject
    param($Objekt, [string]$Name)
    if ($null -eq $Objekt) { return $null }
    if ($Objekt -is [System.Collections.IDictionary]) { return $Objekt[$Name] }
    $p = $Objekt.PSObject.Properties[$Name]
    if ($p) { return $p.Value }
    return $null
}

function Get-Ich {
    $ich = Invoke-GraphAnfrage -Methode GET -Pfad '/me?$select=displayName,mail,userPrincipalName'
    $mail = Get-Wert $ich 'mail'
    if (-not $mail) { $mail = Get-Wert $ich 'userPrincipalName' }
    return [pscustomobject]@{ Name = (Get-Wert $ich 'displayName'); Email = $mail }
}

function ConvertFrom-GraphZeit {
    param($Text)
    if ($Text -is [datetime]) { return [datetime]::SpecifyKind($Text, [DateTimeKind]::Unspecified) }
    $Text = [string]$Text
    if ($Text.Length -gt 19) { $Text = $Text.Substring(0, 19) }
    $formate = [string[]]@('yyyy-MM-ddTHH:mm:ss', 'yyyy-MM-ddTHH:mm', 'yyyy-MM-dd HH:mm:ss', 'yyyy-MM-dd HH:mm')
    return [datetime]::ParseExact($Text, $formate, [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None)
}

function Get-Bloecke {
    param([object[]]$Liste, [int]$Groesse)
    $bloecke = New-Object System.Collections.Generic.List[object]
    for ($i = 0; $i -lt $Liste.Count; $i += $Groesse) {
        $ende = [math]::Min($i + $Groesse, $Liste.Count) - 1
        $bloecke.Add(@($Liste[$i..$ende]))
    }
    return ,$bloecke.ToArray()
}

function Get-FreiBelegt {
    <#
      Liest Frei/Belegt für alle Adressen im Zeitraum [Von, Bis).
      Ergebnis: @{ Belegt = @{ email -> Liste(Start, Ende) }; Fehler = @{ email -> Meldung } }
    #>
    param(
        [Parameter(Mandatory)][string[]]$Emails,
        [Parameter(Mandatory)][datetime]$Von,
        [Parameter(Mandatory)][datetime]$Bis,
        [Parameter(Mandatory)][string]$Zeitzone,
        [bool]$VorlaeufigGiltAlsBelegt = $true
    )
    $belegtStatus = @('busy', 'oof', 'unknown')
    if ($VorlaeufigGiltAlsBelegt) { $belegtStatus += 'tentative' }

    $belegt = @{}
    $fehler = @{}
    $eindeutig = @($Emails | Where-Object { $_ } | ForEach-Object { $_.ToLowerInvariant() } | Select-Object -Unique)
    foreach ($e in $eindeutig) { $belegt[$e] = New-Object System.Collections.Generic.List[object] }

    $header = @{ Prefer = "outlook.timezone=`"$Zeitzone`"" }
    $fensterStart = $Von
    while ($fensterStart -lt $Bis) {
        $fensterEnde = $fensterStart.AddDays($script:MaxTageProAbfrage)
        if ($fensterEnde -gt $Bis) { $fensterEnde = $Bis }
        foreach ($block in (Get-Bloecke -Liste $eindeutig -Groesse $script:MaxPostfaecherProAbfrage)) {
            $body = @{
                schedules = @($block)
                startTime = @{ dateTime = $fensterStart.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $Zeitzone }
                endTime   = @{ dateTime = $fensterEnde.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $Zeitzone }
                availabilityViewInterval = 15
            }
            Write-Verbose "getSchedule $($fensterStart.ToString('dd.MM.yyyy'))–$($fensterEnde.ToString('dd.MM.yyyy')) für $($block.Count) Postfächer"
            $antwort = Invoke-GraphAnfrage -Methode POST -Pfad '/me/calendar/getSchedule' -Body $body -Header $header
            foreach ($info in @(Get-Wert $antwort 'value')) {
                $id = ([string](Get-Wert $info 'scheduleId')).ToLowerInvariant()
                $err = Get-Wert $info 'error'
                if ($err) {
                    $fehler[$id] = [string](Get-Wert $err 'message')
                    continue
                }
                if (-not $belegt.ContainsKey($id)) { $belegt[$id] = New-Object System.Collections.Generic.List[object] }
                foreach ($item in @(Get-Wert $info 'scheduleItems')) {
                    if (-not $item) { continue }
                    $status = ([string](Get-Wert $item 'status')).ToLowerInvariant()
                    if ($belegtStatus -notcontains $status) { continue }
                    $belegt[$id].Add([pscustomobject]@{
                        Start = ConvertFrom-GraphZeit (Get-Wert (Get-Wert $item 'start') 'dateTime')
                        Ende  = ConvertFrom-GraphZeit (Get-Wert (Get-Wert $item 'end') 'dateTime')
                    })
                }
            }
        }
        $fensterStart = $fensterEnde
    }
    return @{ Belegt = $belegt; Fehler = $fehler }
}

function Get-TransaktionsId {
    # Gleiche Eingabe ergibt dieselbe ID. Graph verwirft damit doppelte Anlagen bei Wiederholung.
    param([string]$Text)
    $md5 = [Security.Cryptography.MD5]::Create()
    try { $hash = $md5.ComputeHash([Text.Encoding]::UTF8.GetBytes($Text)) } finally { $md5.Dispose() }
    return (New-Object Guid (, $hash)).ToString()
}

function New-TerminEventBody {
    param(
        [Parameter(Mandatory)]$Konfiguration,
        [Parameter(Mandatory)]$Teilnehmer,
        [Parameter(Mandatory)][datetime]$Start,
        [Parameter(Mandatory)][string]$Betreff,
        [AllowEmptyString()][string]$Text
    )
    $ende = $Start.AddMinutes($Konfiguration.DauerMinuten)
    $anzeigename = ("$($Teilnehmer.Vorname) $($Teilnehmer.Name)").Trim()
    $body = [ordered]@{
        subject = $Betreff
        body = @{ contentType = 'text'; content = $Text }
        start = @{ dateTime = $Start.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $Konfiguration.Zeitzone }
        end   = @{ dateTime = $ende.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $Konfiguration.Zeitzone }
        attendees = @(@{
            emailAddress = @{ address = $Teilnehmer.Email; name = $anzeigename }
            type = 'required'
        })
        showAs = 'busy'
        isReminderOn = $true
        reminderMinutesBeforeStart = $Konfiguration.ErinnerungMinuten
        responseRequested = $true
        allowNewTimeProposals = $true
        transactionId = Get-TransaktionsId "$($Teilnehmer.Email.ToLowerInvariant())|$($Start.ToString('s'))|$Betreff"
    }
    if ($Konfiguration.Kategorie) { $body.categories = @($Konfiguration.Kategorie) }
    if ($Konfiguration.TeamsBesprechung) {
        $body.isOnlineMeeting = $true
        $body.onlineMeetingProvider = 'teamsForBusiness'
    }
    return $body
}

function New-TerminEvent {
    param([Parameter(Mandatory)]$Body)
    $antwort = Invoke-GraphAnfrage -Methode POST -Pfad '/me/events' -Body $Body
    return [pscustomobject]@{ Id = (Get-Wert $antwort 'id'); WebLink = (Get-Wert $antwort 'webLink') }
}

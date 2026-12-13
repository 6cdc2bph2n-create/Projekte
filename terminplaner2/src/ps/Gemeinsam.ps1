    # ---- Gemeinsame Hilfen (vom Build in beide Skripte eingefügt) ----
    $ErrorActionPreference = 'Stop'
    $GraphBasis = 'https://graph.microsoft.com/v1.0'

    function Get-Wert($Objekt, [string]$Name) {
        if ($null -eq $Objekt) { return $null }
        if ($Objekt -is [System.Collections.IDictionary]) { return $Objekt[$Name] }
        $p = $Objekt.PSObject.Properties[$Name]
        if ($p) { return $p.Value }
        return $null
    }

    function Get-Zielordner([string]$Ordner) {
        if ($Ordner) { return $Ordner }
        try {
            $pfad = (New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path
            if ($pfad -and (Test-Path $pfad)) { return $pfad }
        } catch { }
        $pfad = Join-Path $HOME 'Downloads'
        if (Test-Path $pfad) { return $pfad }
        return (Get-Location).Path
    }

    function Schreibe-Json([string]$Pfad, $Objekt) {
        $json = $Objekt | ConvertTo-Json -Depth 8
        [IO.File]::WriteAllText($Pfad, $json, (New-Object Text.UTF8Encoding $false))
    }

    function Verbinde-Graph($Auftrag) {
        if (-not (Get-Command Connect-MgGraph -ErrorAction SilentlyContinue)) {
            Import-Module Microsoft.Graph.Authentication -ErrorAction SilentlyContinue
        }
        if (-not (Get-Command Connect-MgGraph -ErrorAction SilentlyContinue)) {
            Write-Host "Das PowerShell-Modul 'Microsoft.Graph.Authentication' fehlt." -ForegroundColor Yellow
            $a = Read-Host 'Jetzt für deinen Benutzer installieren? (j/n)'
            if ($a -notmatch '^[jJyY]') { throw "Abgebrochen. Installieren mit: Install-Module Microsoft.Graph.Authentication -Scope CurrentUser" }
            Install-Module Microsoft.Graph.Authentication -Scope CurrentUser -Force -AllowClobber
            Import-Module Microsoft.Graph.Authentication
        }
        $param = @{ Scopes = @('Calendars.ReadWrite', 'User.Read') }
        if (Get-Wert $Auftrag 'ClientId') { $param.ClientId = [string](Get-Wert $Auftrag 'ClientId') }
        if (Get-Wert $Auftrag 'TenantId') { $param.TenantId = [string](Get-Wert $Auftrag 'TenantId') }
        if ((Get-Command Connect-MgGraph).Parameters.ContainsKey('NoWelcome')) { $param.NoWelcome = $true }
        Write-Host 'Anmeldung bei Microsoft 365 (Browserfenster beachten) ...'
        Connect-MgGraph @param | Out-Null
        $ich = Invoke-Graph GET '/me?$select=displayName,mail,userPrincipalName'
        $mail = Get-Wert $ich 'mail'
        if (-not $mail) { $mail = Get-Wert $ich 'userPrincipalName' }
        Write-Host "Angemeldet als $(Get-Wert $ich 'displayName') <$mail>" -ForegroundColor Green
        return [pscustomobject]@{ Name = [string](Get-Wert $ich 'displayName'); Email = ([string]$mail).ToLowerInvariant() }
    }

    function Get-HttpStatus($Fehler) {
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
        return 0
    }

    function Invoke-Graph([string]$Methode, [string]$Pfad, $Body, [hashtable]$Header = @{}) {
        $param = @{ Method = $Methode; Uri = "$GraphBasis$Pfad"; Headers = $Header }
        if ($null -ne $Body) {
            $param.Body = ($Body | ConvertTo-Json -Depth 10 -Compress)
            $param.ContentType = 'application/json; charset=utf-8'
        }
        for ($versuch = 1; ; $versuch++) {
            try { return Invoke-MgGraphRequest @param }
            catch {
                $status = Get-HttpStatus $_
                if ($status -in 429, 503, 504 -and $versuch -lt 5) {
                    $warten = [int][math]::Pow(2, $versuch)
                    Write-Warning "Microsoft 365 meldet $status, neuer Versuch in $warten s."
                    Start-Sleep -Seconds $warten
                    continue
                }
                throw
            }
        }
    }

    function ConvertFrom-Kompakt([string]$Text) {
        # 'yyyyMMdd' oder 'yyyyMMddHHmm'
        $format = if ($Text.Length -eq 8) { 'yyyyMMdd' } else { 'yyyyMMddHHmm' }
        return [datetime]::ParseExact($Text, $format, [Globalization.CultureInfo]::InvariantCulture)
    }

    function ConvertFrom-GraphZeit($Text) {
        if ($Text -is [datetime]) { return [datetime]::SpecifyKind($Text, [DateTimeKind]::Unspecified) }
        $Text = [string]$Text
        if ($Text.Length -gt 19) { $Text = $Text.Substring(0, 19) }
        $formate = [string[]]@('yyyy-MM-ddTHH:mm:ss', 'yyyy-MM-ddTHH:mm')
        return [datetime]::ParseExact($Text, $formate, [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None)
    }

    function Get-FreiBelegt([string[]]$Emails, [datetime]$Von, [datetime]$Bis, [string]$Zeitzone, [bool]$Vorlaeufig) {
        # Ergebnis: @{ Belegt = @{ email -> List[{Start;Ende}] }; Fehler = @{ email -> Meldung } }
        $belegtStatus = @('busy', 'oof', 'unknown')
        if ($Vorlaeufig) { $belegtStatus += 'tentative' }
        $belegt = @{}; $fehler = @{}
        $liste = @($Emails | Where-Object { $_ } | ForEach-Object { $_.ToLowerInvariant() } | Select-Object -Unique)
        foreach ($e in $liste) { $belegt[$e] = New-Object System.Collections.Generic.List[object] }
        $header = @{ Prefer = "outlook.timezone=`"$Zeitzone`"" }
        $start = $Von
        while ($start -lt $Bis) {
            $ende = $start.AddDays(31)
            if ($ende -gt $Bis) { $ende = $Bis }
            for ($i = 0; $i -lt $liste.Count; $i += 20) {
                $block = @($liste[$i..([math]::Min($i + 20, $liste.Count) - 1)])
                Write-Host ("  Frei/Belegt {0:dd.MM.yyyy} bis {1:dd.MM.yyyy}, {2} Postfächer" -f $start, $ende.AddDays(-1), $block.Count)
                $body = @{
                    schedules = $block
                    startTime = @{ dateTime = $start.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $Zeitzone }
                    endTime   = @{ dateTime = $ende.ToString('yyyy-MM-ddTHH:mm:ss'); timeZone = $Zeitzone }
                    availabilityViewInterval = 15
                }
                $antwort = Invoke-Graph POST '/me/calendar/getSchedule' $body $header
                foreach ($info in @(Get-Wert $antwort 'value')) {
                    $id = ([string](Get-Wert $info 'scheduleId')).ToLowerInvariant()
                    $err = Get-Wert $info 'error'
                    if ($err) { $fehler[$id] = [string](Get-Wert $err 'message'); continue }
                    if (-not $belegt.ContainsKey($id)) { $belegt[$id] = New-Object System.Collections.Generic.List[object] }
                    foreach ($item in @(Get-Wert $info 'scheduleItems')) {
                        if (-not $item) { continue }
                        if ($belegtStatus -notcontains ([string](Get-Wert $item 'status')).ToLowerInvariant()) { continue }
                        $belegt[$id].Add([pscustomobject]@{
                            Start = ConvertFrom-GraphZeit (Get-Wert (Get-Wert $item 'start') 'dateTime')
                            Ende  = ConvertFrom-GraphZeit (Get-Wert (Get-Wert $item 'end') 'dateTime')
                        })
                    }
                }
            }
            $start = $ende
        }
        return @{ Belegt = $belegt; Fehler = $fehler }
    }
    # ---- Ende gemeinsame Hilfen ----

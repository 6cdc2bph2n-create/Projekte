# Pester-Tests der in Terminplaner2.html eingebetteten PowerShell-Skripte, mit nachgebautem Microsoft Graph.
# Aufruf: Invoke-Pester tests/Skripte.Tests.ps1   (vorher: node build.mjs)

BeforeAll {
    $html = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '..\Terminplaner2.html'))
    function Get-Vorlage([string]$Id) {
        $m = [regex]::Match($html, "<script type=`"text/plain`" id=`"$Id`">(.*?)</script>", 'Singleline')
        if (-not $m.Success) { throw "Vorlage $Id fehlt" }
        return $m.Groups[1].Value.TrimStart()
    }
    function New-Skript([string]$Id, $Daten, [string]$Name) {
        $json = $Daten | ConvertTo-Json -Depth 6 -Compress
        $text = (Get-Vorlage $Id).Replace('__DATEN__', $json)
        $pfad = Join-Path $TestDrive $Name
        [IO.File]::WriteAllText($pfad, $text, (New-Object Text.UTF8Encoding $true))
        return $pfad
    }

    # ---- nachgebautes Graph ----
    function global:Connect-MgGraph { param($Scopes, $ClientId, $TenantId, [switch]$NoWelcome) $global:FakeConnect = @{ ClientId = $ClientId; TenantId = $TenantId } }
    function global:Invoke-MgGraphRequest {
        param($Method, $Uri, $Headers, $Body, $ContentType)
        $global:FakeAufrufe.Add([pscustomobject]@{ Method = $Method; Uri = $Uri; Body = $Body; Headers = $Headers })
        if ($Uri -match '/me\?') { return @{ displayName = 'Ich Selbst'; mail = 'Ich@Firma.de' } }
        if ($Uri -match 'getSchedule') {
            if ($global:Fake429 -gt 0) { $global:Fake429--; throw 'Response status code does not indicate success: 429 (TooManyRequests).' }
            $b = $Body | ConvertFrom-Json
            $fVon = ([datetime]$b.startTime.dateTime).ToString('s'); $fBis = ([datetime]$b.endTime.dateTime).ToString('s')
            $werte = foreach ($s in $b.schedules) {
                if ($global:FakeFehler -contains $s) { @{ scheduleId = $s; error = @{ message = 'Kein Zugriff' } }; continue }
                $items = @($global:FakeBelegt[$s] | Where-Object { $_ -and $_[0] -ge $fVon -and $_[0] -lt $fBis } | ForEach-Object { @{ status = $_[2]; start = @{ dateTime = $_[0] + '.0000000' }; end = @{ dateTime = $_[1] + '.0000000' } } })
                @{ scheduleId = $s; scheduleItems = $items }
            }
            return @{ value = @($werte) }
        }
        if ($Uri -match '/me/events') {
            $global:FakeEvents.Add(($Body | ConvertFrom-Json))
            if ($global:FakeEventFehler -and ($Body -match $global:FakeEventFehler)) { throw 'Response status code does not indicate success: 400 (BadRequest).' }
            return @{ id = 'EV' + $global:FakeEvents.Count }
        }
        throw "Unerwartet: $Method $Uri"
    }
    function global:Start-Sleep { param($Seconds) }
}

function global:Reset-Fake {
    $global:FakeAufrufe = New-Object System.Collections.Generic.List[object]
    $global:FakeEvents = New-Object System.Collections.Generic.List[object]
    $global:FakeBelegt = @{}
    $global:FakeFehler = @()
    $global:Fake429 = 0
    $global:FakeEventFehler = $null
    Get-ChildItem $TestDrive -Filter 'terminplaner2-*.json' -ErrorAction SilentlyContinue | Remove-Item
}


AfterAll {
    Remove-Item function:global:Connect-MgGraph, function:global:Invoke-MgGraphRequest, function:global:Start-Sleep, function:global:Reset-Fake -ErrorAction SilentlyContinue
}

Describe 'Kalender-Skript' {
    BeforeEach { Reset-Fake }
    BeforeAll {
        $emails = @('anna@firma.de') + (1..25 | ForEach-Object { "p$_@firma.de" }) + 'extern@partner.de'
        $script:auftrag = [ordered]@{ Von = '20270104'; Bis = '20270301'; Zeitzone = 'W. Europe Standard Time'; VorlaeufigGiltAlsBelegt = $false
            ClientId = 'cid'; TenantId = $null; Emails = $emails }
    }
    It 'liest in Blöcken (20 Postfächer, 31 Tage), mit Wiederholung, und schreibt die JSON-Datei' {
        $global:FakeBelegt['anna@firma.de'] = @(, @('2027-01-05T09:00:00', '2027-01-05T10:00:00', 'busy'))
        $global:FakeBelegt['anna@firma.de'] += , @('2027-01-06T09:00:00', '2027-01-06T10:00:00', 'tentative')
        $global:FakeBelegt['ich@firma.de'] = @(, @('2027-02-10T08:00:00', '2027-02-10T12:00:00', 'oof'))
        $global:FakeFehler = @('extern@partner.de')
        $global:Fake429 = 1
        $pfad = New-Skript 'ps-kalender' $script:auftrag 'k.ps1'
        & $pfad -Ordner $TestDrive -OhnePause 6>$null 3>$null

        $global:FakeConnect.ClientId | Should -Be 'cid'
        $anfragen = @($global:FakeAufrufe | Where-Object Uri -match 'getSchedule')
        $anfragen.Count | Should -Be 5   # 2 Fenster x 2 Blöcke + 1 Wiederholung
        $anfragen[0].Headers.Prefer | Should -Be 'outlook.timezone="W. Europe Standard Time"'
        ($anfragen[1].Body | ConvertFrom-Json).schedules.Count | Should -Be 20

        $datei = Get-ChildItem $TestDrive -Filter 'terminplaner2-kalender-*.json'
        @($datei).Count | Should -Be 1
        $bytes = [IO.File]::ReadAllBytes($datei.FullName)
        $bytes[0] | Should -Be ([byte][char]'{')   # ohne BOM
        $j = [IO.File]::ReadAllText($datei.FullName) | ConvertFrom-Json
        $j._meta.organisator | Should -Be 'ich@firma.de'
        $j._meta.von | Should -Be '2027-01-04'
        $j._meta.bis | Should -Be '2027-03-01'
        @($j.OhneVerfuegbarkeit) | Should -Be @('extern@partner.de')
        @($j.'anna@firma.de').Count | Should -Be 1     # tentative zählt hier nicht
        ([datetime]@($j.'anna@firma.de')[0].Start).ToString('s') | Should -Be '2027-01-05T09:00:00'
        @($j.'ich@firma.de').Count | Should -Be 1
        $j.PSObject.Properties.Name | Should -Contain 'p25@firma.de'
        $j.PSObject.Properties.Name | Should -Not -Contain 'extern@partner.de'
    }
    It 'funktioniert auch eingefügt (Invoke-Expression ohne Parameter)' {
        $text = [IO.File]::ReadAllText((New-Skript 'ps-kalender' $script:auftrag 'k2.ps1'))
        $text = $text.Replace('[switch]$OhnePause)', '[switch]$OhnePause = $true)').Replace('[string]$Ordner,', "[string]`$Ordner = '$TestDrive',")
        Invoke-Expression $text 6>$null 3>$null
        @(Get-ChildItem $TestDrive -Filter 'terminplaner2-kalender-*.json').Count | Should -Be 1
    }
}

Describe 'Sende-Skript' {
    BeforeEach { Reset-Fake }
    BeforeAll {
        $morgen = (Get-Date).Date.AddDays(1)
        while ($morgen.DayOfWeek -in 'Saturday', 'Sunday') { $morgen = $morgen.AddDays(1) }
        $script:tag = $morgen
        $t = { param($id, $mail, $vn, $std) [ordered]@{ Id = $id; Email = $mail; Vorname = $vn; Name = 'Test'; Start = $morgen.AddHours($std).ToString('yyyyMMddHHmm'); Dauer = 30; Betreff = "Gespräch $vn"; Text = "Hallo $vn" } }
        $script:auftrag = [ordered]@{
            LaufId = 'L1'; Zeitzone = 'W. Europe Standard Time'; TeamsBesprechung = $true; Kategorie = 'Terminplaner'; ErinnerungMinuten = 10
            PufferMinuten = 15; VorlaeufigGiltAlsBelegt = $true; ClientId = $null; TenantId = $null; Erzwingen = $false
            Termine = @((& $t 'a' 'anna@firma.de' 'Anna' 9), (& $t 'b' 'bernd@firma.de' 'Bernd' 10), (& $t 'c' 'cora@firma.de' 'Cora' 11), (& $t 'd' 'dirk@firma.de' 'Dirk' 13))
        }
        $script:fmt = { param($h, $m = 0) $script:tag.AddHours($h).AddMinutes($m).ToString('yyyy-MM-ddTHH:mm:ss') }
    }
    It 'prüft neu, lässt Konflikte aus, legt Termine an und schreibt das Ergebnis' {
        $global:FakeBelegt['bernd@firma.de'] = @(, @((& $script:fmt 10 15), (& $script:fmt 11), 'busy'))      # Teilnehmer belegt
        $global:FakeBelegt['ich@firma.de'] = @(, @((& $script:fmt 11 30), (& $script:fmt 12), 'tentative'))    # Puffer nach Cora
        $global:FakeFehler = @('dirk@firma.de')                                                                     # ohne Frei/Belegt: nur eigener Kalender
        $pfad = New-Skript 'ps-senden' $script:auftrag 's.ps1'
        & $pfad -Ordner $TestDrive -Ja -OhnePause 6>$null

        $global:FakeEvents.Count | Should -Be 2
        $e = $global:FakeEvents[0]
        $e.subject | Should -Be 'Gespräch Anna'
        $e.attendees[0].emailAddress.address | Should -Be 'anna@firma.de'
        $e.isOnlineMeeting | Should -BeTrue
        $e.onlineMeetingProvider | Should -Be 'teamsForBusiness'
        $e.categories | Should -Be @('Terminplaner')
        $e.reminderMinutesBeforeStart | Should -Be 10
        ([datetime]$e.start.dateTime).ToString('s') | Should -Be $script:tag.AddHours(9).ToString('s')
        $e.transactionId | Should -Match '^[0-9a-f-]{36}$'

        $erg = [IO.File]::ReadAllText((Join-Path $TestDrive 'terminplaner2-ergebnis-L1.json')) | ConvertFrom-Json
        $s = @{}; foreach ($x in $erg.Ergebnisse) { $s[$x.Id] = $x }
        $s['a'].Status | Should -Be 'GESENDET'; $s['a'].EventId | Should -Be 'EV1'
        $s['b'].Status | Should -Match '^KONFLIKT: Teilnehmer belegt'
        $s['c'].Status | Should -Match '^KONFLIKT: du bist belegt'
        $s['d'].Status | Should -Be 'GESENDET'
    }
    It 'legt bei einem zweiten Lauf nichts doppelt an und meldet Fehler je Termin' {
        $global:FakeEventFehler = 'Gespräch Bernd'
        $pfad = New-Skript 'ps-senden' $script:auftrag 's.ps1'
        & $pfad -Ordner $TestDrive -Ja -OhnePause 6>$null
        $global:FakeEvents.Count | Should -Be 4
        $global:FakeEvents.Clear()
        & $pfad -Ordner $TestDrive -Ja -OhnePause 6>$null
        @($global:FakeEvents | ForEach-Object subject) | Should -Be @('Gespräch Bernd')
        $erg = [IO.File]::ReadAllText((Join-Path $TestDrive 'terminplaner2-ergebnis-L1.json')) | ConvertFrom-Json
        @($erg.Ergebnisse | Where-Object Status -eq 'GESENDET').Count | Should -Be 3
        ($erg.Ergebnisse | Where-Object Id -eq 'b').Status | Should -Match '^FEHLER'
    }
    It '-NurAnzeigen legt nichts an; Erzwingen übergeht Belegungen' {
        $global:FakeBelegt['anna@firma.de'] = @(, @((& $script:fmt 9), (& $script:fmt 10), 'busy'))
        $pfad = New-Skript 'ps-senden' $script:auftrag 's.ps1'
        & $pfad -Ordner $TestDrive -NurAnzeigen -OhnePause 6>$null
        $global:FakeEvents.Count | Should -Be 0
        $a = [ordered]@{} + $script:auftrag; $a.Erzwingen = $true; $a.LaufId = 'L2'
        & (New-Skript 'ps-senden' $a 's2.ps1') -Ordner $TestDrive -Ja -OhnePause 6>$null
        $global:FakeEvents.Count | Should -Be 4
    }
    It 'fragt ohne -Ja nach und bricht bei "n" ab' {
        Mock Read-Host { 'n' }
        $pfad = New-Skript 'ps-senden' $script:auftrag 's.ps1'
        & $pfad -Ordner $TestDrive -OhnePause 6>$null
        $global:FakeEvents.Count | Should -Be 0
    }
    It 'lässt Termine in der Vergangenheit und am Wochenende aus' {
        $a = [ordered]@{} + $script:auftrag; $a.LaufId = 'L3'
        $sa = (Get-Date).Date.AddDays(1); while ($sa.DayOfWeek -ne 'Saturday') { $sa = $sa.AddDays(1) }
        $a.Termine = @(
            [ordered]@{ Id = 'alt'; Email = 'x@firma.de'; Vorname = 'X'; Name = 'Y'; Start = (Get-Date).AddDays(-1).ToString('yyyyMMddHHmm'); Dauer = 30; Betreff = 'b'; Text = '' },
            [ordered]@{ Id = 'sa'; Email = 'x@firma.de'; Vorname = 'X'; Name = 'Y'; Start = $sa.AddHours(10).ToString('yyyyMMddHHmm'); Dauer = 30; Betreff = 'b'; Text = '' })
        & (New-Skript 'ps-senden' $a 's3.ps1') -Ordner $TestDrive -Ja -OhnePause 6>$null
        $global:FakeEvents.Count | Should -Be 0
        $erg = [IO.File]::ReadAllText((Join-Path $TestDrive 'terminplaner2-ergebnis-L3.json')) | ConvertFrom-Json
        ($erg.Ergebnisse | Where-Object Id -eq 'alt').Status | Should -Match 'Vergangenheit'
        ($erg.Ergebnisse | Where-Object Id -eq 'sa').Status | Should -Match 'Wochenende'
    }
}

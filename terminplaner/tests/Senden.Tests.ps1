# Ende-zu-Ende: Planen.ps1 (offline) -> Vorschau bearbeiten -> Senden.ps1 gegen einen nachgebauten Graph.
BeforeAll {
    . "$PSScriptRoot/_Laden.ps1"
    $script:Wurzel = Split-Path -Parent $PSScriptRoot
    $script:Jetzt = [datetime]'2027-01-01T08:00:00'

    # Nachgebauter Graph
    function global:Connect-MgGraph { param($Scopes, $ClientId, $TenantId, [switch]$NoWelcome) }
    function global:Invoke-MgGraphRequest {
        param($Method, $Uri, $Body, $ContentType, $Headers)
        if ($Uri -match '/me\?') { return @{ displayName = 'Ich'; mail = 'ich@firma.de' } }
        if ($Uri -like '*/getSchedule') {
            $b = $Body | ConvertFrom-Json
            return @{ value = @($b.schedules | ForEach-Object {
                $id = $_
                @{ scheduleId = $id; scheduleItems = @($global:FakeBelegt | Where-Object { $_.Email -eq $id } | ForEach-Object {
                    @{ status = 'busy'; start = @{ dateTime = $_.Start }; end = @{ dateTime = $_.Ende } } }) }
            }) }
        }
        if ($Uri -like '*/me/events') {
            $global:FakeEvents.Add(($Body | ConvertFrom-Json))
            return @{ id = "EV$($global:FakeEvents.Count)"; webLink = 'https://outlook' }
        }
        throw "Unerwartete Anfrage $Method $Uri"
    }

    $script:Konfig = Join-Path $TestDrive 'config.json'
    @{
        Modus = 'Einmalig'; Einmalig = @{ Von = '2027-01-11'; Bis = '2027-01-15' }
        DauerMinuten = 30; PufferMinuten = 0; MaxTermineProTag = 0; SlotRasterMinuten = 30
        Wochentage = @{ Montag = @{ FruehesterStart = '09:00'; SpaetesterStart = '11:00' } }
        Bundesland = 'NW'; Verteilung = 'FruehestMoeglich'
        Betreff = 'Gespräch {Monat} {Jahr} – {Vorname}'; Text = 'Hallo {Vorname}, bis {Wochentag}.'
        TeamsBesprechung = $true
    } | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $script:Konfig -Encoding UTF8
    $script:Liste = Join-Path $TestDrive 'liste.csv'
    [IO.File]::WriteAllText($script:Liste, "Name;Vorname;Email`nMüller;Anna;anna@firma.de`nBerg;Tom;tom@firma.de`nKrause;Lena;lena@firma.de`n")

    & (Join-Path $script:Wurzel 'Planen.ps1') -Konfiguration $script:Konfig -Teilnehmer $script:Liste -Offline `
        -OrganisatorEmail 'ich@firma.de' -Jetzt $script:Jetzt -Ausgabe (Join-Path $TestDrive 'aus') 6>$null
    $script:Vorschau = (Get-ChildItem (Join-Path $TestDrive 'aus') -Filter 'vorschau_*.csv' | Select-Object -First 1).FullName
}

AfterAll {
    Remove-Item function:global:Connect-MgGraph, function:global:Invoke-MgGraphRequest -ErrorAction SilentlyContinue
}

Describe 'Senden.ps1' {
    BeforeEach {
        $global:FakeEvents = New-Object System.Collections.Generic.List[object]
        $global:FakeBelegt = @()
    }

    It 'Planen.ps1 legt Vorschau und Konfigurationskopie an' {
        $script:Vorschau | Should -Exist
        [IO.Path]::ChangeExtension($script:Vorschau, '.config.json') | Should -Exist
        $z = Import-Vorschau -Pfad $script:Vorschau
        $z.Start | Should -Be @('09:00', '09:30', '10:00')
    }

    It 'sendet mit -WhatIf nichts und ändert die Datei nicht' {
        $vorher = Get-FileHash $script:Vorschau
        & (Join-Path $script:Wurzel 'Senden.ps1') -Vorschau $script:Vorschau -Jetzt $script:Jetzt -WhatIf 6>$null
        $global:FakeEvents.Count | Should -Be 0
        (Get-FileHash $script:Vorschau).Hash | Should -Be $vorher.Hash
    }

    It 'legt Termine an, respektiert "weglassen", meldet Konflikte und schreibt Status zurück' {
        # Tom weglassen, Lena von Hand auf einen Mittwoch verschieben (kein erlaubter Wochentag)
        $z = Import-Vorschau -Pfad $script:Vorschau
        ($z | Where-Object Email -eq 'tom@firma.de').Aktion = 'weglassen'
        ($z | Where-Object Email -eq 'lena@firma.de').Datum = '13.01.2027'
        Export-Vorschau -Zeilen $z -Pfad $script:Vorschau

        & (Join-Path $script:Wurzel 'Senden.ps1') -Vorschau $script:Vorschau -Jetzt $script:Jetzt -Confirm:$false 6>$null 3>$null

        $global:FakeEvents.Count | Should -Be 1
        $ev = $global:FakeEvents[0]
        $ev.subject | Should -Be 'Gespräch Januar 2027 – Anna'
        $ev.body.content | Should -Be 'Hallo Anna, bis Montag.'
        $ev.attendees[0].emailAddress.address | Should -Be 'anna@firma.de'
        $ev.isOnlineMeeting | Should -BeTrue

        $r = Import-Vorschau -Pfad $script:Vorschau
        ($r | Where-Object Email -eq 'anna@firma.de').Status | Should -Be 'GESENDET'
        ($r | Where-Object Email -eq 'anna@firma.de').EventId | Should -Be 'EV1'
        ($r | Where-Object Email -eq 'tom@firma.de').EventId | Should -Be ''
        ($r | Where-Object Email -eq 'lena@firma.de').Status | Should -BeLike 'KONFLIKT*kein erlaubter Wochentag*'
    }

    It 'überspringt beim zweiten Lauf bereits gesendete Termine und erkennt neue Belegungen' {
        $z = Import-Vorschau -Pfad $script:Vorschau
        ($z | Where-Object Email -eq 'lena@firma.de').Datum = '11.01.2027'
        ($z | Where-Object Email -eq 'tom@firma.de').Aktion = 'senden'
        Export-Vorschau -Zeilen $z -Pfad $script:Vorschau
        # Tom ist inzwischen um 09:30 belegt
        $global:FakeBelegt = @([pscustomobject]@{ Email = 'tom@firma.de'; Start = '2027-01-11T09:30:00'; Ende = '2027-01-11T10:00:00' })

        & (Join-Path $script:Wurzel 'Senden.ps1') -Vorschau $script:Vorschau -Jetzt $script:Jetzt -Confirm:$false 6>$null 3>$null

        $global:FakeEvents.Count | Should -Be 1
        $global:FakeEvents[0].attendees[0].emailAddress.address | Should -Be 'lena@firma.de'
        $r = Import-Vorschau -Pfad $script:Vorschau
        ($r | Where-Object Email -eq 'anna@firma.de').EventId | Should -Be 'EV1'
        ($r | Where-Object Email -eq 'lena@firma.de').Status | Should -Be 'GESENDET'
        ($r | Where-Object Email -eq 'tom@firma.de').Status | Should -BeLike 'KONFLIKT*Teilnehmer belegt*'
    }
}

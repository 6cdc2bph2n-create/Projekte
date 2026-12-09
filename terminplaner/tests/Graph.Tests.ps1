BeforeAll {
    . "$PSScriptRoot/_Laden.ps1"
    # Platzhalter, damit Pester die Graph-Befehle ersetzen kann
    function Invoke-MgGraphRequest { param($Method, $Uri, $Body, $ContentType, $Headers) }
}

Describe 'Get-FreiBelegt' {
    It 'teilt in Blöcke von höchstens 20 Postfächern und 31 Tagen' {
        $script:aufrufe = New-Object System.Collections.Generic.List[object]
        Mock Invoke-MgGraphRequest {
            $script:aufrufe.Add(($Body | ConvertFrom-Json))
            @{ value = @() }
        }
        $emails = 1..45 | ForEach-Object { "p$_@firma.de" }
        $null = Get-FreiBelegt -Emails $emails -Von ([datetime]'2027-01-01') -Bis ([datetime]'2027-03-12') -Zeitzone 'W. Europe Standard Time'
        $script:aufrufe.Count | Should -Be 9    # 3 Blöcke x 3 Zeitfenster (31 + 31 + 8 Tage)
        foreach ($a in $script:aufrufe) {
            $a.schedules.Count | Should -BeLessOrEqual 20
            ([datetime]$a.endTime.dateTime - [datetime]$a.startTime.dateTime).TotalDays | Should -BeLessThan 62
        }
        ($script:aufrufe | ForEach-Object { $_.schedules } | Select-Object -Unique).Count | Should -Be 45
        [datetime]$script:aufrufe[-1].endTime.dateTime | Should -Be ([datetime]'2027-03-12')
    }

    It 'wertet Status, Fehler und Zeitzonen-Header aus' {
        Mock Invoke-MgGraphRequest {
            $Headers.Prefer | Should -Be 'outlook.timezone="W. Europe Standard Time"'
            @{ value = @(
                @{ scheduleId = 'Ich@Firma.de'; scheduleItems = @(
                    @{ status = 'busy';      start = @{ dateTime = '2027-01-11T09:00:00.0000000' }; end = @{ dateTime = '2027-01-11T10:00:00.0000000' } }
                    @{ status = 'tentative'; start = @{ dateTime = '2027-01-11T11:00:00.0000000' }; end = @{ dateTime = '2027-01-11T12:00:00.0000000' } }
                    @{ status = 'free';      start = @{ dateTime = '2027-01-11T13:00:00.0000000' }; end = @{ dateTime = '2027-01-11T14:00:00.0000000' } }
                    @{ status = 'workingElsewhere'; start = @{ dateTime = '2027-01-11T15:00:00.0000000' }; end = @{ dateTime = '2027-01-11T16:00:00.0000000' } }
                    @{ status = 'oof';       start = @{ dateTime = '2027-01-12T00:00:00.0000000' }; end = @{ dateTime = '2027-01-13T00:00:00.0000000' } }
                ) }
                @{ scheduleId = 'extern@partner.de'; error = @{ message = 'Mailbox not found'; responseCode = 'ErrorMailRecipientNotFound' } }
            ) }
        }
        $r = Get-FreiBelegt -Emails 'ich@firma.de','extern@partner.de' -Von ([datetime]'2027-01-11') -Bis ([datetime]'2027-01-14') -Zeitzone 'W. Europe Standard Time'
        $r.Belegt['ich@firma.de'].Count | Should -Be 3
        $r.Belegt['ich@firma.de'][0].Start | Should -Be ([datetime]'2027-01-11T09:00:00')
        $r.Fehler['extern@partner.de'] | Should -Be 'Mailbox not found'

        $r2 = Get-FreiBelegt -Emails 'ich@firma.de' -Von ([datetime]'2027-01-11') -Bis ([datetime]'2027-01-14') -Zeitzone 'W. Europe Standard Time' -VorlaeufigGiltAlsBelegt $false
        $r2.Belegt['ich@firma.de'].Count | Should -Be 2
    }
}

Describe 'Invoke-GraphAnfrage' {
    It 'wiederholt bei 429 und gibt danach das Ergebnis zurück' {
        $script:n = 0
        Mock Start-Sleep { }
        Mock Invoke-MgGraphRequest {
            $script:n++
            if ($script:n -lt 3) { throw 'Response status code does not indicate success: 429 (Too Many Requests).' }
            @{ id = 'ok' }
        }
        (Invoke-GraphAnfrage -Methode GET -Pfad '/me').id | Should -Be 'ok'
        $script:n | Should -Be 3
        Should -Invoke Start-Sleep -Times 2 -Exactly
    }
    It 'gibt andere Fehler sofort weiter' {
        Mock Start-Sleep { }
        Mock Invoke-MgGraphRequest { throw 'Response status code does not indicate success: 403 (Forbidden).' }
        { Invoke-GraphAnfrage -Methode GET -Pfad '/me' } | Should -Throw '*403*'
        Should -Invoke Start-Sleep -Times 0 -Exactly
    }
    It 'gibt nach 5 Versuchen auf' {
        Mock Start-Sleep { }
        Mock Invoke-MgGraphRequest { throw 'Response status code does not indicate success: 503 (Service Unavailable).' }
        { Invoke-GraphAnfrage -Methode GET -Pfad '/me' } | Should -Throw '*503*'
        Should -Invoke Invoke-MgGraphRequest -Times 5 -Exactly
    }
}

Describe 'New-TerminEventBody' {
    BeforeAll {
        $k = New-TestKonfiguration
        $tn = [pscustomobject]@{ Vorname = 'Anna'; Name = 'Müller'; Email = 'Anna@Firma.de' }
        $b = New-TerminEventBody -Konfiguration $k -Teilnehmer $tn -Start ([datetime]'2027-01-11T09:00') -Betreff 'Gespräch' -Text 'Hallo'
    }
    It 'setzt Zeiten in der konfigurierten Zeitzone' {
        $b.start.dateTime | Should -Be '2027-01-11T09:00:00'
        $b.end.dateTime | Should -Be '2027-01-11T09:30:00'
        $b.start.timeZone | Should -Be 'W. Europe Standard Time'
    }
    It 'lädt den Teilnehmer als Pflichtteilnehmer ein und erzeugt eine Teams-Besprechung' {
        $b.attendees[0].emailAddress.address | Should -Be 'Anna@Firma.de'
        $b.attendees[0].emailAddress.name | Should -Be 'Anna Müller'
        $b.attendees[0].type | Should -Be 'required'
        $b.isOnlineMeeting | Should -BeTrue
        $b.onlineMeetingProvider | Should -Be 'teamsForBusiness'
        $b.categories | Should -Be @('Terminplaner')
    }
    It 'lässt Teams weg, wenn abgeschaltet' {
        $k2 = New-TestKonfiguration @{ TeamsBesprechung = $false }
        $b2 = New-TerminEventBody -Konfiguration $k2 -Teilnehmer $tn -Start ([datetime]'2027-01-11T09:00') -Betreff 'x' -Text ''
        $b2.Contains('isOnlineMeeting') | Should -BeFalse
    }
    It 'erzeugt eine stabile transactionId' {
        $b3 = New-TerminEventBody -Konfiguration $k -Teilnehmer $tn -Start ([datetime]'2027-01-11T09:00') -Betreff 'Gespräch' -Text 'anders'
        $b3.transactionId | Should -Be $b.transactionId
        $b4 = New-TerminEventBody -Konfiguration $k -Teilnehmer $tn -Start ([datetime]'2027-01-11T09:30') -Betreff 'Gespräch' -Text 'Hallo'
        $b4.transactionId | Should -Not -Be $b.transactionId
    }
}

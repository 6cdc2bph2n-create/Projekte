BeforeAll {
    . "$PSScriptRoot/_Laden.ps1"
    $script:Jetzt = [datetime]'2027-01-01T08:00:00'
    function Plane {
        param($Konfig, $Teilnehmer, [hashtable]$Belegt = @{}, [string[]]$Ohne = @(), $Jetzt = $script:Jetzt)
        $ctx = New-PlanungsKontext -Konfiguration $Konfig -Belegt $Belegt -OrganisatorEmail 'ich@firma.de' -Jetzt $Jetzt -OhneVerfuegbarkeit $Ohne
        return New-Terminplan -Kontext $ctx -Teilnehmer $Teilnehmer
    }
    function Iv { param($s, $e) [pscustomobject]@{ Start = (D $s); Ende = (D $e) } }
}

Describe 'New-Terminplan' {
    It 'plant in den frühesten freien Slot und vermeidet eigene Überschneidungen' {
        $z = Plane (New-TestKonfiguration) @((New-TN 'a@firma.de'), (New-TN 'b@firma.de'))
        $z[0].Datum | Should -Be '11.01.2027'; $z[0].Start | Should -Be '09:00'; $z[0].Ende | Should -Be '09:30'
        $z[1].Datum | Should -Be '11.01.2027'; $z[1].Start | Should -Be '09:30'
        $z.Status | Should -Be @('GEPLANT', 'GEPLANT')
    }
    It 'hält den Puffer zwischen Terminen ein' {
        $k = New-TestKonfiguration @{ PufferMinuten = 15 }
        $b = @{ 'ich@firma.de' = @(Iv '2027-01-11 09:00' '2027-01-11 09:30') }
        $z = Plane $k @((New-TN 'a@firma.de'), (New-TN 'b@firma.de')) $b
        $z[0].Start | Should -Be '10:00'
        $z[1].Start | Should -Be '11:00'
    }
    It 'hält die Höchstzahl pro Tag ein' {
        $k = New-TestKonfiguration @{ MaxTermineProTag = 2 }
        $z = Plane $k @((New-TN 'a@x.de'), (New-TN 'b@x.de'), (New-TN 'c@x.de'))
        $z[2].Datum | Should -Be '13.01.2027'
        $z[2].Start | Should -Be '14:00'
    }
    It 'berücksichtigt den Kalender des Teilnehmers' {
        $b = @{ 'a@firma.de' = @(Iv '2027-01-11 00:00' '2027-01-12 00:00') }
        $z = Plane (New-TestKonfiguration) @((New-TN 'a@firma.de')) $b
        $z[0].Datum | Should -Be '13.01.2027'
    }
    It 'plant ohne Teilnehmer-Kalender, wenn Frei/Belegt nicht verfügbar ist, und vermerkt das' {
        $b = @{ 'a@extern.de' = @(Iv '2027-01-11 00:00' '2027-01-12 00:00') }
        $z = Plane (New-TestKonfiguration) @((New-TN 'a@extern.de')) $b -Ohne @('A@extern.de')
        $z[0].Datum | Should -Be '11.01.2027'
        $z[0].Hinweis | Should -BeLike '*nicht verfügbar*'
    }
    It 'spart Feiertage und Sperrtage aus' {
        $k = New-TestKonfiguration @{
            Einmalig = @{ Von = '2027-01-01'; Bis = '2027-01-15' }
            Wochentage = @{ Freitag = @{ FruehesterStart = '09:00'; SpaetesterStart = '09:00' } }
            ZusaetzlicheSperrtage = @('2027-01-08')
        }
        $z = Plane $k @((New-TN 'a@x.de'))
        $z[0].Datum | Should -Be '15.01.2027'   # 01.01. Neujahr, 08.01. Sperrtag
    }
    It 'meldet KEIN_SLOT mit Grund' {
        $b = @{ 'ich@firma.de' = @(Iv '2027-01-11 00:00' '2027-01-16 00:00') }
        $z = Plane (New-TestKonfiguration) @((New-TN 'a@x.de')) $b
        $z[0].Status | Should -Be 'KEIN_SLOT'
        $z[0].Aktion | Should -Be 'weglassen'
        $z[0].Datum | Should -Be ''
        $z[0].Hinweis | Should -BeLike '*Organisator belegt*'
    }
    It 'verteilt bei Gleichmaessig auf verschiedene Tage' {
        $k = New-TestKonfiguration @{ Verteilung = 'Gleichmaessig' }
        $z = Plane $k @((New-TN 'a@x.de'), (New-TN 'b@x.de'), (New-TN 'c@x.de'))
        $z.Datum | Should -Be @('11.01.2027', '13.01.2027', '11.01.2027')
        $z[2].Start | Should -Be '09:30'
    }
    It 'plant keine Slots vor dem aktuellen Zeitpunkt' {
        $z = Plane (New-TestKonfiguration) @((New-TN 'a@x.de')) -Jetzt ([datetime]'2027-01-11T10:15:00')
        $z[0].Start | Should -Be '10:30'
    }
    It 'plant monatlich je Teilnehmer einen Termin pro Monat, nie am Wochenende und im Zeitfenster' {
        $k = New-TestKonfiguration @{ Modus = 'Monatlich'; Verteilung = 'Gleichmaessig'; MaxTermineProTag = 1; Betreff = '{Monat} {Jahr}' }
        $tn = @((New-TN 'a@x.de'), (New-TN 'b@x.de'), (New-TN 'c@x.de'))
        $z = Plane $k $tn
        $z.Count | Should -Be 36
        $z | Where-Object Status -ne 'GEPLANT' | Should -BeNullOrEmpty
        foreach ($t in $tn) {
            $monate = $z | Where-Object Email -eq $t.Email | ForEach-Object { (ConvertTo-Datum $_.Datum).ToString('yyyy-MM') }
            ($monate | Select-Object -Unique).Count | Should -Be 12
        }
        foreach ($r in $z) {
            $d = (ConvertTo-Datum $r.Datum).Add((ConvertTo-Uhrzeit $r.Start))
            $d.DayOfWeek | Should -BeIn @([DayOfWeek]::Monday, [DayOfWeek]::Wednesday)
            $r.Periode | Should -Be $d.ToString('yyyy-MM')
            $r.Betreff | Should -Be "$($script:MonatsNamen[$d.Month - 1]) $($d.Year)"
        }
        # Tageslimit 1: kein Tag doppelt belegt
        ($z | Group-Object Datum | Where-Object Count -gt 1) | Should -BeNullOrEmpty
    }
}

Describe 'Test-TerminSlot' {
    BeforeAll {
        $ctx = New-PlanungsKontext -Konfiguration (New-TestKonfiguration @{ MaxTermineProTag = 1 }) -Belegt @{
            'b@x.de' = @(Iv '2027-01-13 14:00' '2027-01-13 14:30')
        } -OrganisatorEmail 'ich@firma.de' -Jetzt $script:Jetzt
        Add-GeplanterTermin -Kontext $ctx -Start (D '2027-01-11 09:00') -Email 'a@x.de'
    }
    It 'akzeptiert einen gültigen Slot' {
        Test-TerminSlot -Kontext $ctx -Start (D '2027-01-13 14:30') -Email 'a@x.de' | Should -BeNullOrEmpty
    }
    It 'meldet <Fall>' -ForEach @(
        @{ Fall = 'Wochenende'; Start = '2027-01-16 10:00'; Muster = '*Wochenende*' }
        @{ Fall = 'falschen Wochentag'; Start = '2027-01-12 10:00'; Muster = '*kein erlaubter Wochentag*' }
        @{ Fall = 'Zeitfenster'; Start = '2027-01-13 16:00'; Muster = '*außerhalb*' }
        @{ Fall = 'Tageslimit'; Start = '2027-01-11 10:30'; Muster = '*Tageslimit*' }
        @{ Fall = 'Teilnehmer belegt'; Start = '2027-01-13 14:00'; Muster = '*Teilnehmer belegt*'; Email = 'b@x.de' }
        @{ Fall = 'Vergangenheit'; Start = '2026-12-28 09:00'; Muster = '*Vergangenheit*' }
    ) {
        $mail = if ($Email) { $Email } else { 'c@x.de' }
        (Test-TerminSlot -Kontext $ctx -Start (D $Start) -Email $mail) -join '|' | Should -BeLike $Muster
    }
}

BeforeAll { . "$PSScriptRoot/_Laden.ps1" }

Describe 'ConvertTo-TerminKonfiguration' {
    It 'liest eine gültige Konfiguration' {
        $k = New-TestKonfiguration
        $k.Modus | Should -Be 'Einmalig'
        $k.Wochentage[[DayOfWeek]::Monday].Frueh | Should -Be ([TimeSpan]'09:00:00')
        $k.Wochentage[[DayOfWeek]::Wednesday].Spaet | Should -Be ([TimeSpan]'15:00:00')
        $k.Wochentage.Count | Should -Be 2
    }
    It 'lehnt <Tag> ab' -ForEach @(@{ Tag = 'Samstag' }, @{ Tag = 'Sonntag' }, @{ Tag = 'Saturday' }) {
        $wt = @{ Montag = @{ FruehesterStart = '09:00'; SpaetesterStart = '10:00' } }
        $wt[$Tag] = @{ FruehesterStart = '09:00'; SpaetesterStart = '10:00' }
        { New-TestKonfiguration @{ Wochentage = $wt } } | Should -Throw '*Wochenende*'
    }
    It 'lehnt SpaetesterStart vor FruehesterStart ab' {
        { New-TestKonfiguration @{ Wochentage = @{ Montag = @{ FruehesterStart = '12:00'; SpaetesterStart = '09:00' } } } } | Should -Throw '*vor FruehesterStart*'
    }
    It 'verlangt mindestens einen Wochentag' {
        { New-TestKonfiguration @{ Wochentage = @{} } } | Should -Throw '*mindestens ein Wochentag*'
    }
    It 'meldet unbekannte Variablen im Betreff' {
        { New-TestKonfiguration @{ Betreff = 'Termin {KW}' } } | Should -Throw '*{KW}*'
    }
    It 'meldet ungültigen Modus, Dauer und Bundesland gemeinsam' {
        $f = { New-TestKonfiguration @{ Modus = 'Woechentlich'; DauerMinuten = 0; Bundesland = 'XX' } }
        $f | Should -Throw '*Modus*'
        $f | Should -Throw '*DauerMinuten*'
        $f | Should -Throw '*Bundesland*'
    }
}

Describe 'Get-TerminPerioden' {
    It 'liefert 12 Monate' {
        $k = New-TestKonfiguration @{ Modus = 'Monatlich' }
        $p = Get-TerminPerioden -Konfiguration $k -Jetzt ([datetime]'2026-12-01')
        $p.Count | Should -Be 12
        $p[0].Von | Should -Be ([datetime]'2027-01-01')
        $p[1].Bis | Should -Be ([datetime]'2027-02-28')
        $p[11].Bezeichnung | Should -Be '2027-12'
    }
    It 'überspringt vergangene Monate' {
        $k = New-TestKonfiguration @{ Modus = 'Monatlich' }
        $p = Get-TerminPerioden -Konfiguration $k -Jetzt ([datetime]'2027-03-15')
        $p.Count | Should -Be 10
        $p[0].Bezeichnung | Should -Be '2027-03'
    }
    It 'kann über den Jahreswechsel gehen' {
        $k = New-TestKonfiguration @{ Modus = 'Monatlich'; Monatlich = @{ Jahr = 2027; StartMonat = 7; AnzahlMonate = 12 } }
        $p = Get-TerminPerioden -Konfiguration $k -Jetzt ([datetime]'2027-01-01')
        $p[-1].Bezeichnung | Should -Be '2028-06'
    }
}

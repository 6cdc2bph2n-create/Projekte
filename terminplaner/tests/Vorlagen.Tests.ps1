BeforeAll { . "$PSScriptRoot/_Laden.ps1" }

Describe 'Expand-Vorlage' {
    BeforeAll {
        $tn = [pscustomobject]@{ Vorname = 'Jörg'; Name = 'Schäfer'; Email = 'j@firma.de' }
        $werte = Get-VorlagenWerte -Teilnehmer $tn -Start ([datetime]'2027-03-03T14:30:00')
    }
    It 'ersetzt alle Variablen' {
        Expand-Vorlage -Vorlage '{Monat}|{MonatZahl}|{Jahr}|{Datum}|{Uhrzeit}|{Wochentag}|{Vorname}|{Name}|{Email}' -Werte $werte |
            Should -Be 'März|03|2027|03.03.2027|14:30|Mittwoch|Jörg|Schäfer|j@firma.de'
    }
    It 'lässt Text ohne Variablen unverändert' {
        Expand-Vorlage -Vorlage 'Jour fixe' -Werte $werte | Should -Be 'Jour fixe'
    }
    It 'liefert leeren Text für leere Vorlage' {
        Expand-Vorlage -Vorlage '' -Werte $werte | Should -Be ''
    }
    It 'meldet unbekannte Variablen' {
        { Expand-Vorlage -Vorlage 'Termin {Quartal}' -Werte $werte } | Should -Throw '*{Quartal}*'
    }
}

BeforeAll { . "$PSScriptRoot/_Laden.ps1" }

Describe 'Import-Teilnehmer' {
    It 'liest Semikolon-CSV in UTF-8 mit BOM' {
        $p = Join-Path $TestDrive 'a.csv'
        [IO.File]::WriteAllText($p, "Name;Vorname;Email`r`nMüller;Anna;anna@firma.de`r`n", (New-Object Text.UTF8Encoding($true)))
        $t = Import-Teilnehmer -Pfad $p
        $t.Count | Should -Be 1
        $t[0].Name | Should -Be 'Müller'
        $t[0].Email | Should -Be 'anna@firma.de'
    }
    It 'liest Komma-CSV ohne BOM und alternative Spaltennamen' {
        $p = Join-Path $TestDrive 'b.csv'
        [IO.File]::WriteAllText($p, "Nachname,Vorname,E-Mail`nKrause,Lena,lena@firma.de`nBerg,Tom,tom@firma.de`n", (New-Object Text.UTF8Encoding($false)))
        $t = Import-Teilnehmer -Pfad $p
        $t.Count | Should -Be 2
        $t[1].Vorname | Should -Be 'Tom'
    }
    It 'liest Windows-1252 (Excel-Export) mit Umlauten' {
        $p = Join-Path $TestDrive 'c.csv'
        $bytes = [byte[]]@(0x4E,0x61,0x6D,0x65,0x3B,0x56,0x6F,0x72,0x6E,0x61,0x6D,0x65,0x3B,0x45,0x6D,0x61,0x69,0x6C,0x0D,0x0A) +   # Name;Vorname;Email
                 [byte[]]@(0x53,0x63,0x68,0xE4,0x66,0x65,0x72,0x3B,0x4A,0xF6,0x72,0x67,0x3B) +                                    # Schäfer;Jörg;
                 [Text.Encoding]::ASCII.GetBytes("j@firma.de`r`n")
        [IO.File]::WriteAllBytes($p, $bytes)
        $t = Import-Teilnehmer -Pfad $p
        $t[0].Name | Should -Be 'Schäfer'
        $t[0].Vorname | Should -Be 'Jörg'
    }
    It 'überspringt Dubletten, ungültige Adressen, Leerzeilen und die eigene Adresse' {
        $p = Join-Path $TestDrive 'd.csv'
        [IO.File]::WriteAllText($p, "Name;Vorname;Email`nA;A;a@firma.de`n;;`nB;B;keine-mail`nC;C;A@FIRMA.DE`nIch;Selbst;ich@firma.de`nD;D;d@firma.de`n")
        $t = Import-Teilnehmer -Pfad $p -EigeneEmail 'Ich@Firma.de' -WarningAction SilentlyContinue
        $t.Email | Should -Be @('a@firma.de', 'd@firma.de')
    }
    It 'meldet fehlende Spalten' {
        $p = Join-Path $TestDrive 'e.csv'
        [IO.File]::WriteAllText($p, "Name;Email`nA;a@firma.de`n")
        { Import-Teilnehmer -Pfad $p } | Should -Throw '*Vorname*'
    }
}

Describe 'Vorschau schreiben und lesen' {
    It 'übersteht den Hin- und Rückweg inkl. Anführungszeichen und Umlauten' {
        $p = Join-Path $TestDrive 'v.csv'
        $z = [pscustomobject]@{ Aktion='senden'; Status='GEPLANT'; Periode='2027-01'; Datum='11.01.2027'; Wochentag='Montag'; Start='09:00'; Ende='09:30'
                                Vorname='Jörg'; Name='Schäfer'; Email='j@firma.de'; Betreff='Gespräch "Q1"; Teil 1'; Hinweis=''; EventId='' }
        Export-Vorschau -Zeilen @($z) -Pfad $p
        $r = Import-Vorschau -Pfad $p
        $r.Count | Should -Be 1
        $r[0].Betreff | Should -Be 'Gespräch "Q1"; Teil 1'
        $r[0].Name | Should -Be 'Schäfer'
        [IO.File]::ReadAllBytes($p)[0] | Should -Be 0xEF
    }
}

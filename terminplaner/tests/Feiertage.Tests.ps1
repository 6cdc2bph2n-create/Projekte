BeforeAll { . "$PSScriptRoot/_Laden.ps1" }

Describe 'Get-Ostersonntag' {
    It 'berechnet <Jahr> korrekt' -ForEach @(
        @{ Jahr = 2024; Erwartet = '2024-03-31' }
        @{ Jahr = 2025; Erwartet = '2025-04-20' }
        @{ Jahr = 2026; Erwartet = '2026-04-05' }
        @{ Jahr = 2027; Erwartet = '2027-03-28' }
        @{ Jahr = 2028; Erwartet = '2028-04-16' }
    ) {
        (Get-Ostersonntag -Jahr $Jahr).ToString('yyyy-MM-dd') | Should -Be $Erwartet
    }
}

Describe 'Get-Feiertage' {
    It 'enthält die bundesweiten Feiertage 2027' {
        $f = Get-Feiertage -Jahr 2027 -Bundesland DE | ForEach-Object { $_.Datum.ToString('yyyy-MM-dd') }
        $f | Should -Be @('2027-01-01','2027-03-26','2027-03-29','2027-05-01','2027-05-06','2027-05-17','2027-10-03','2027-12-25','2027-12-26')
    }
    It 'NW hat Fronleichnam und Allerheiligen, aber keinen Reformationstag' {
        $f = Get-Feiertage -Jahr 2027 -Bundesland NW
        ($f | Where-Object Name -eq 'Fronleichnam').Datum.ToString('yyyy-MM-dd') | Should -Be '2027-05-27'
        $f.Name | Should -Contain 'Allerheiligen'
        $f.Name | Should -Not -Contain 'Reformationstag'
    }
    It 'Buß- und Bettag in Sachsen: <Jahr> -> <Erwartet>' -ForEach @(
        @{ Jahr = 2026; Erwartet = '2026-11-18' }
        @{ Jahr = 2027; Erwartet = '2027-11-17' }
        @{ Jahr = 2028; Erwartet = '2028-11-22' }
    ) {
        $f = Get-Feiertage -Jahr $Jahr -Bundesland SN
        ($f | Where-Object Name -eq 'Buß- und Bettag').Datum.ToString('yyyy-MM-dd') | Should -Be $Erwartet
    }
    It 'Länderfeiertage: <Land> hat <Name>' -ForEach @(
        @{ Land = 'BY'; Name = 'Heilige Drei Könige' }
        @{ Land = 'BE'; Name = 'Internationaler Frauentag' }
        @{ Land = 'MV'; Name = 'Internationaler Frauentag' }
        @{ Land = 'TH'; Name = 'Weltkindertag' }
        @{ Land = 'SL'; Name = 'Mariä Himmelfahrt' }
        @{ Land = 'NI'; Name = 'Reformationstag' }
        @{ Land = 'HH'; Name = 'Reformationstag' }
    ) {
        (Get-Feiertage -Jahr 2027 -Bundesland $Land).Name | Should -Contain $Name
    }
    It 'Hessen hat keinen Reformationstag und keine Heiligen Drei Könige' {
        $n = (Get-Feiertage -Jahr 2027 -Bundesland HE).Name
        $n | Should -Not -Contain 'Reformationstag'
        $n | Should -Not -Contain 'Heilige Drei Könige'
        $n | Should -Contain 'Fronleichnam'
    }
    It 'lehnt unbekannte Bundesländer ab' {
        { Get-Feiertage -Jahr 2027 -Bundesland XY } | Should -Throw '*Unbekanntes Bundesland*'
    }
}

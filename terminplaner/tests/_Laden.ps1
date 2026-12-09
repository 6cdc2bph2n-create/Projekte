# Lädt alle Quellmodule für die Tests.
$src = Join-Path (Split-Path -Parent $PSScriptRoot) 'src'
foreach ($datei in 'Feiertage','Vorlagen','Konfiguration','CsvImport','Planer','Graph','Ablauf','Api') {
    . (Join-Path $src "$datei.ps1")
}

function New-TestKonfiguration {
    param([hashtable]$Ueberschreiben = @{})
    $roh = [ordered]@{
        Modus = 'Einmalig'
        Einmalig = @{ Von = '2027-01-11'; Bis = '2027-01-15' }
        Monatlich = @{ Jahr = 2027; StartMonat = 1; AnzahlMonate = 12 }
        DauerMinuten = 30
        PufferMinuten = 0
        MaxTermineProTag = 0
        SlotRasterMinuten = 30
        Wochentage = @{
            Montag = @{ FruehesterStart = '09:00'; SpaetesterStart = '11:00' }
            Mittwoch = @{ FruehesterStart = '14:00'; SpaetesterStart = '15:00' }
        }
        Bundesland = 'NW'
        ZusaetzlicheSperrtage = @()
        Verteilung = 'FruehestMoeglich'
        Betreff = 'Gespräch {Monat} {Jahr} {Vorname}'
        Text = 'Hallo {Vorname}'
        TeamsBesprechung = $true
    }
    foreach ($s in $Ueberschreiben.Keys) { $roh[$s] = $Ueberschreiben[$s] }
    $json = $roh | ConvertTo-Json -Depth 5
    return ConvertTo-TerminKonfiguration -Roh ($json | ConvertFrom-Json)
}

function New-TN { param($Email, $Vorname = 'Test', $Name = 'Person') [pscustomobject]@{ Name = $Name; Vorname = $Vorname; Email = $Email } }
function D { param([string]$s) [datetime]::ParseExact($s, 'yyyy-MM-dd HH:mm', [Globalization.CultureInfo]::InvariantCulture) }

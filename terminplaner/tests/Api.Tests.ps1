BeforeAll {
    . "$PSScriptRoot/_Laden.ps1"
    $script:Web = Join-Path (Split-Path -Parent $PSScriptRoot) 'web'
    function Neu {
        $d = ConvertFrom-BelegtObjekt ([pscustomobject]@{
            'ich@firma.de' = @([pscustomobject]@{ Start = '2027-01-11T09:00:00'; Ende = '2027-01-11T10:00:00' })
            'OhneVerfuegbarkeit' = @('extern@partner.de')
        })
        $z = New-ApiZustand -Token 'geheim' -Port 8765 -WebOrdner $script:Web -Demo -DemoDaten $d
        $z.Jetzt = { [datetime]'2027-01-01T08:00:00' }
        return $z
    }
    function Api { param($Zustand, $Pfad, $Daten, $Methode = 'POST')
        $json = if ($null -ne $Daten) { $Daten | ConvertTo-Json -Depth 10 } else { '' }
        Invoke-ApiAnfrage -Zustand $Zustand -Methode $Methode -Pfad $Pfad -Body $json
    }
    $script:Konfig = @{
        Modus = 'Einmalig'; Einmalig = @{ Von = '2027-01-11'; Bis = '2027-01-15' }
        DauerMinuten = 30; PufferMinuten = 0; MaxTermineProTag = 0; SlotRasterMinuten = 30
        Wochentage = @{ Montag = @{ FruehesterStart = '09:00'; SpaetesterStart = '11:00' } }
        Bundesland = 'NW'; Verteilung = 'FruehestMoeglich'; Betreff = 'Gespräch {Monat} – {Vorname}'; Text = 'Hallo {Vorname}'
        TeamsBesprechung = $true
    }
    $script:TN = @(@{ Name = 'Müller'; Vorname = 'Anna'; Email = 'anna@firma.de' }, @{ Name = 'Partner'; Vorname = 'Paul'; Email = 'extern@partner.de' })
}

Describe 'Test-AnfrageErlaubt' {
    BeforeAll { $z = Neu }
    It 'erlaubt API mit Token und korrektem Host' {
        Test-AnfrageErlaubt -Zustand $z -Pfad '/api/status' -Kopf @{ Host = 'localhost:8765'; 'X-Terminplaner-Token' = 'geheim' } | Should -BeNullOrEmpty
    }
    It 'lehnt fehlendes Token ab' {
        (Test-AnfrageErlaubt -Zustand $z -Pfad '/api/status' -Kopf @{ Host = 'localhost:8765' }).Status | Should -Be 401
    }
    It 'lehnt falsches Token ab (Groß-/Kleinschreibung zählt)' {
        (Test-AnfrageErlaubt -Zustand $z -Pfad '/api/status' -Kopf @{ Host = 'localhost:8765'; 'x-terminplaner-token' = 'GEHEIM' }).Status | Should -Be 401
    }
    It 'lehnt fremden Host ab (DNS-Rebinding)' {
        (Test-AnfrageErlaubt -Zustand $z -Pfad '/' -Kopf @{ Host = 'boese.example:8765' }).Status | Should -Be 403
    }
    It 'lehnt fremde Herkunft ab' {
        (Test-AnfrageErlaubt -Zustand $z -Pfad '/api/status' -Kopf @{ Host = 'localhost:8765'; Origin = 'https://boese.example'; 'X-Terminplaner-Token' = 'geheim' }).Status | Should -Be 403
    }
    It 'erlaubt statische Dateien ohne Token' {
        Test-AnfrageErlaubt -Zustand $z -Pfad '/app.js' -Kopf @{ Host = '127.0.0.1:8765' } | Should -BeNullOrEmpty
    }
}

Describe 'Get-StatischeDatei' {
    It 'liefert index.html für /' {
        (Get-StatischeDatei -WebOrdner $script:Web -Pfad '/').Typ | Should -BeLike 'text/html*'
    }
    It 'blockiert Pfad-Traversal: <Pfad>' -ForEach @(
        @{ Pfad = '/../Planen.ps1' }, @{ Pfad = '/%2e%2e/Planen.ps1' }, @{ Pfad = '/..\Planen.ps1' }, @{ Pfad = '/C:/Windows/win.ini' }
    ) {
        Get-StatischeDatei -WebOrdner $script:Web -Pfad $Pfad | Should -BeNullOrEmpty
    }
    It 'liefert nichts für unbekannte Dateien' {
        Get-StatischeDatei -WebOrdner $script:Web -Pfad '/gibtsnicht.js' | Should -BeNullOrEmpty
    }
}

Describe 'Invoke-ApiAnfrage' {
    It 'meldet Status und Demo-Modus' {
        $r = Api (Neu) '/api/status' $null 'GET'
        $r.Status | Should -Be 200
        $r.Daten.demo | Should -BeTrue
        $r.Daten.angemeldet | Should -BeFalse
    }
    It 'verlangt Anmeldung vor dem Planen' {
        $r = Api (Neu) '/api/planen' @{ konfiguration = $script:Konfig; teilnehmer = $script:TN }
        $r.Status | Should -Be 401
    }
    It 'liefert Konfigurationsfehler je Feld' {
        $k = $script:Konfig.Clone(); $k.DauerMinuten = 0; $k.Betreff = 'x {KW}'
        $r = Api (Neu) '/api/konfiguration/pruefen' @{ konfiguration = $k }
        $r.Daten.ok | Should -BeFalse
        $r.Daten.fehler.Feld | Should -Contain 'DauerMinuten'
        $r.Daten.fehler.Feld | Should -Contain 'Betreff'
        (Api (Neu) '/api/konfiguration/pruefen' @{ konfiguration = $script:Konfig }).Daten.ok | Should -BeTrue
    }
    It 'liest Teilnehmer aus Windows-1252-Bytes und meldet Warnungen' {
        $z = Neu; $null = Api $z '/api/anmelden' @{}
        $bytes = [Text.Encoding]::GetEncoding(1252).GetBytes("Name;Vorname;Email`r`nSchäfer;Jörg;j@firma.de`r`nIch;Selbst;ich@firma.de`r`nX;Y;kaputt`r`n")
        $r = Api $z '/api/teilnehmer' @{ inhalt = [Convert]::ToBase64String($bytes) }
        $r.Status | Should -Be 200
        @($r.Daten.teilnehmer).Count | Should -Be 1
        $r.Daten.teilnehmer[0].Name | Should -Be 'Schäfer'
        @($r.Daten.warnungen).Count | Should -Be 2
    }
    It 'plant, prüft, sendet und überspringt bereits Gesendetes' {
        $z = Neu; $null = Api $z '/api/anmelden' @{}
        $plan = Api $z '/api/planen' @{ konfiguration = $script:Konfig; teilnehmer = $script:TN }
        $plan.Status | Should -Be 200
        $zeilen = @($plan.Daten.zeilen)
        $zeilen[0].Start | Should -Be '10:00'     # 09:00–10:00 belegt
        $zeilen[1].Hinweis | Should -BeLike '*nicht verfügbar*'
        @($plan.Daten.hinweise).Count | Should -Be 1

        # Zeile 2 auf Samstag verschieben -> Konflikt
        $zeilen[1].Datum = '16.01.2027'
        $p = Api $z '/api/pruefen' @{ konfiguration = $script:Konfig; zeilen = $zeilen }
        $p.Daten.zulaessig | Should -Be 1
        $p.Daten.zeilen[1].Status | Should -Be 'KONFLIKT: Wochenende'

        $s = Api $z '/api/senden' @{ konfiguration = $script:Konfig; zeile = $zeilen[0] }
        $s.Daten.zeile.Status | Should -Be 'GESENDET'
        $s.Daten.zeile.EventId | Should -Be 'DEMO-1'
        $z.DemoEvents.Count | Should -Be 1
        $z.DemoEvents[0].attendees[0].emailAddress.address | Should -Be 'anna@firma.de'
        $z.DemoEvents[0].subject | Should -Be 'Gespräch Januar – Anna'

        $s2 = Api $z '/api/senden' @{ konfiguration = $script:Konfig; zeile = $s.Daten.zeile }
        $s2.Daten.uebersprungen | Should -BeTrue
        $z.DemoEvents.Count | Should -Be 1

        $w = Api $z '/api/senden' @{ konfiguration = $script:Konfig; zeile = $p.Daten.zeilen[1] }
        $w.Daten.zeile.Status | Should -Be 'KONFLIKT: Wochenende'
        $z.DemoEvents.Count | Should -Be 1
    }
    It 'exportiert und importiert die Vorschau' {
        $z = Neu
        $zeile = @{ Aktion = 'senden'; Status = 'GEPLANT'; Datum = '11.01.2027'; Start = '09:00'; Vorname = 'Jörg'; Name = 'Schäfer'; Email = 'j@firma.de'; Betreff = 'a "b"; c' }
        $csv = (Api $z '/api/vorschau/export' @{ zeilen = @($zeile) }).Daten.csv
        $b64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($csv))
        $r = Api $z '/api/vorschau/import' @{ inhalt = $b64 }
        $r.Daten.zeilen[0].Betreff | Should -Be 'a "b"; c'
        $r.Daten.zeilen[0].Name | Should -Be 'Schäfer'
    }
    It 'meldet unbekannte Routen und ungültiges JSON' {
        (Invoke-ApiAnfrage -Zustand (Neu) -Methode GET -Pfad '/api/gibtsnicht').Status | Should -Be 404
        (Invoke-ApiAnfrage -Zustand (Neu) -Methode POST -Pfad '/api/planen' -Body '{kaputt').Status | Should -Be 400
    }
    It 'setzt beim Beenden das Flag' {
        $z = Neu
        $null = Api $z '/api/beenden' @{}
        $z.Beenden | Should -BeTrue
    }
}

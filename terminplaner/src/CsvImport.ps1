# CSV-Dateien lesen (Teilnehmerliste und Vorschau) und Vorschau schreiben.

function ConvertFrom-TextBytes {
    <#
      Wandelt Bytes mit Kodierungserkennung in Text:
      BOM (UTF-8, UTF-16) > gültiges UTF-8 > Windows-1252 (Excel-Export).
    #>
    param([Parameter(Mandatory)][AllowEmptyCollection()][byte[]]$Bytes)
    $bytes = $Bytes
    if ($bytes.Length -eq 0) { return '' }
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
        return [Text.Encoding]::UTF8.GetString($bytes, 3, $bytes.Length - 3)
    }
    if ($bytes.Length -ge 2 -and $bytes[0] -eq 0xFF -and $bytes[1] -eq 0xFE) {
        return [Text.Encoding]::Unicode.GetString($bytes, 2, $bytes.Length - 2)
    }
    if ($bytes.Length -ge 2 -and $bytes[0] -eq 0xFE -and $bytes[1] -eq 0xFF) {
        return [Text.Encoding]::BigEndianUnicode.GetString($bytes, 2, $bytes.Length - 2)
    }
    try {
        $strikt = New-Object System.Text.UTF8Encoding($false, $true)
        return $strikt.GetString($bytes)
    } catch {
        try { $ansi = [Text.Encoding]::GetEncoding(1252) }
        catch { $ansi = [Text.Encoding]::GetEncoding(28591) }
        return $ansi.GetString($bytes)
    }
}

function Read-TextDatei {
    param([Parameter(Mandatory)][string]$Pfad)
    $voll = (Resolve-Path -LiteralPath $Pfad).ProviderPath
    return ConvertFrom-TextBytes -Bytes ([IO.File]::ReadAllBytes($voll))
}

function Get-CsvTrennzeichen {
    param([Parameter(Mandatory)][string]$Kopfzeile)
    $kandidaten = @(';', ',', "`t")
    $best = ';'; $max = -1
    foreach ($z in $kandidaten) {
        $n = ($Kopfzeile.ToCharArray() | Where-Object { $_ -eq $z[0] }).Count
        if ($n -gt $max) { $max = $n; $best = $z }
    }
    return $best
}

function Read-CsvDatei {
    param([Parameter(Mandatory)][string]$Pfad)
    if (-not (Test-Path -LiteralPath $Pfad)) { throw "Datei nicht gefunden: $Pfad" }
    return ConvertFrom-CsvText -Text (Read-TextDatei -Pfad $Pfad)
}

function ConvertFrom-CsvText {
    param([Parameter(Mandatory)][AllowEmptyString()][string]$Text)
    $text = $Text
    $zeilen = @($text -split "\r?\n" | Where-Object { $_.Trim() -ne '' -and $_ -notmatch '^#TYPE' })
    if ($zeilen.Count -eq 0) { return @() }
    # Excel schreibt manchmal "sep=;" in die erste Zeile
    if ($zeilen[0] -match '^sep=(.)$') {
        $trenn = $Matches[1]; $zeilen = @($zeilen | Select-Object -Skip 1)
    } else {
        $trenn = Get-CsvTrennzeichen -Kopfzeile $zeilen[0]
    }
    if ($zeilen.Count -eq 0) { return @() }
    return @($zeilen | ConvertFrom-Csv -Delimiter $trenn)
}

$script:SpaltenAliase = @{
    'name' = 'Name'; 'nachname' = 'Name'; 'lastname' = 'Name'; 'surname' = 'Name'
    'vorname' = 'Vorname'; 'firstname' = 'Vorname'; 'givenname' = 'Vorname'
    'email' = 'Email'; 'e-mail' = 'Email'; 'mail' = 'Email'; 'emailadresse' = 'Email'; 'e-mail-adresse' = 'Email'; 'e-mailadresse' = 'Email'
}

function Test-EmailAdresse {
    param([string]$Adresse)
    return [bool]($Adresse -match '^[^@\s;,<>"]+@[^@\s;,<>"]+\.[^@\s;,<>"]{2,}$')
}

function Import-Teilnehmer {
    <#
      Liest die Teilnehmerliste (Spalten Name, Vorname, Email).
      Ungültige Zeilen, Dubletten und die eigene Adresse werden mit Warnung übersprungen.
    #>
    [CmdletBinding(DefaultParameterSetName = 'Pfad')]
    param(
        [Parameter(Mandatory, ParameterSetName = 'Pfad')][string]$Pfad,
        [Parameter(Mandatory, ParameterSetName = 'Bytes')][byte[]]$Bytes,
        [string]$EigeneEmail
    )
    if ($PSCmdlet.ParameterSetName -eq 'Bytes') {
        $zeilen = @(ConvertFrom-CsvText -Text (ConvertFrom-TextBytes -Bytes $Bytes))
    } else {
        $zeilen = @(Read-CsvDatei -Pfad $Pfad)
    }
    if ($zeilen.Count -eq 0) { throw 'Teilnehmerliste ist leer.' }

    # Spalten zuordnen
    $zuordnung = @{}
    foreach ($p in $zeilen[0].PSObject.Properties) {
        $norm = ($p.Name -replace '[﻿"]', '').Trim().ToLowerInvariant() -replace '\s', ''
        if ($script:SpaltenAliase.ContainsKey($norm)) { $zuordnung[$script:SpaltenAliase[$norm]] = $p.Name }
    }
    $fehlend = @('Name','Vorname','Email' | Where-Object { -not $zuordnung.ContainsKey($_) })
    if ($fehlend.Count -gt 0) {
        throw "Teilnehmerliste: Spalte(n) $($fehlend -join ', ') fehlen. Gefunden: $(($zeilen[0].PSObject.Properties.Name) -join ', ')"
    }

    $gesehen = @{}
    $ergebnis = New-Object System.Collections.Generic.List[object]
    $nr = 1
    foreach ($z in $zeilen) {
        $nr++
        $name = ([string]$z.($zuordnung.Name)).Trim()
        $vorname = ([string]$z.($zuordnung.Vorname)).Trim()
        $email = ([string]$z.($zuordnung.Email)).Trim()
        if (-not $name -and -not $vorname -and -not $email) { continue }
        if (-not (Test-EmailAdresse $email)) {
            Write-Warning "Teilnehmerliste Zeile ${nr}: ungültige E-Mail '$email' ($vorname $name), übersprungen."; continue
        }
        $schluessel = $email.ToLowerInvariant()
        if ($EigeneEmail -and $schluessel -eq $EigeneEmail.ToLowerInvariant()) {
            Write-Warning "Teilnehmerliste Zeile ${nr}: '$email' ist deine eigene Adresse, übersprungen."; continue
        }
        if ($gesehen.ContainsKey($schluessel)) {
            Write-Warning "Teilnehmerliste Zeile ${nr}: '$email' kommt doppelt vor, übersprungen."; continue
        }
        $gesehen[$schluessel] = $true
        $ergebnis.Add([pscustomobject]@{ Name = $name; Vorname = $vorname; Email = $email })
    }
    if ($ergebnis.Count -eq 0) { throw 'Teilnehmerliste enthält keine gültigen Einträge.' }
    return ,$ergebnis.ToArray()
}

$script:VorschauSpalten = @('Aktion','Status','Periode','Datum','Wochentag','Start','Ende','Vorname','Name','Email','Betreff','Hinweis','EventId')

function ConvertTo-VorschauText {
    <# Vorschau als CSV-Text mit Semikolon, alle Felder in Anführungszeichen. #>
    param([Parameter(Mandatory)][AllowEmptyCollection()][object[]]$Zeilen)
    $text = New-Object System.Collections.Generic.List[string]
    $text.Add((($script:VorschauSpalten | ForEach-Object { '"' + $_ + '"' }) -join ';'))
    foreach ($z in $Zeilen) {
        $werte = foreach ($s in $script:VorschauSpalten) {
            $v = [string]$z.$s
            '"' + ($v -replace '"', '""') + '"'
        }
        $text.Add($werte -join ';')
    }
    return ($text -join "`r`n") + "`r`n"
}

function Export-Vorschau {
    <# Schreibt die Vorschau als CSV mit Semikolon und UTF-8-BOM (öffnet sauber in deutschem Excel). #>
    param(
        [Parameter(Mandatory)][AllowEmptyCollection()][object[]]$Zeilen,
        [Parameter(Mandatory)][string]$Pfad
    )
    $ordner = Split-Path -Parent $Pfad
    if ($ordner -and -not (Test-Path -LiteralPath $ordner)) { New-Item -ItemType Directory -Path $ordner | Out-Null }
    $voll = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Pfad)
    [IO.File]::WriteAllText($voll, (ConvertTo-VorschauText -Zeilen $Zeilen), (New-Object System.Text.UTF8Encoding($true)))
}

function Import-Vorschau {
    [CmdletBinding(DefaultParameterSetName = 'Pfad')]
    param(
        [Parameter(Mandatory, ParameterSetName = 'Pfad')][string]$Pfad,
        [Parameter(Mandatory, ParameterSetName = 'Bytes')][byte[]]$Bytes
    )
    if ($PSCmdlet.ParameterSetName -eq 'Bytes') { $zeilen = @(ConvertFrom-CsvText -Text (ConvertFrom-TextBytes -Bytes $Bytes)) }
    else { $zeilen = @(Read-CsvDatei -Pfad $Pfad) }
    $ergebnis = foreach ($z in $zeilen) {
        $o = [ordered]@{}
        foreach ($s in $script:VorschauSpalten) {
            $p = $z.PSObject.Properties | Where-Object { ($_.Name -replace '[﻿"]', '').Trim() -eq $s } | Select-Object -First 1
            $o[$s] = if ($p) { ([string]$p.Value).Trim() } else { '' }
        }
        [pscustomobject]$o
    }
    return ,@($ergebnis)
}

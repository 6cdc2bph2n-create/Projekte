# Arbeitsplatz · Netzwerk auslesen
# Liest IP-Adressen, WLAN, VPN, DNS, Proxy und prüft die Erreichbarkeit wichtiger Ziele. Ergebnis kommt in die Zwischenablage.
# Das Skript ändert nichts am System und übermittelt keine Daten. Es baut nur kurze Testverbindungen zu Microsoft-Diensten auf. Läuft mit Windows PowerShell 5.1 und PowerShell 7.
& {
  $ErrorActionPreference = 'SilentlyContinue'
  Write-Host 'Angaben werden gesammelt ...'

  function T($sb) {
    try {
      $r = @(& $sb) | Where-Object { $null -ne $_ -and "$_".Trim() -ne '' } | ForEach-Object { "$_".Trim() }
      $r = @($r)
      if ($r.Count -eq 0) { return $null }
      if ($r.Count -eq 1) { return $r[0] }
      return ,$r
    } catch { return $null }
  }
  function P($name, $wert) { [ordered]@{ name = $name; wert = $wert } }
  function Erstes { foreach ($x in $args) { if ($null -ne $x -and "$x".Trim() -ne '') { return "$x".Trim() } }; return $null }
  $bereiche = New-Object System.Collections.ArrayList
  function Bereich($titel, $werte) { [void]$bereiche.Add([ordered]@{ titel = $titel; werte = @($werte) }) }


  function Port($h, $p) {
    try {
      $c = New-Object System.Net.Sockets.TcpClient
      $iar = $c.BeginConnect($h, $p, $null, $null)
      $ok = $iar.AsyncWaitHandle.WaitOne(3000, $false) -and $c.Connected
      $c.Close()
      if ($ok) { 'erreichbar' } else { 'nicht erreichbar' }
    } catch { 'nicht erreichbar' }
  }

  $cfg = @(Get-NetIPConfiguration | Where-Object { $_.IPv4Address -and $_.NetAdapter.Status -eq 'Up' })
  $haupt = $cfg | Where-Object { $_.IPv4DefaultGateway } | Select-Object -First 1
  $gw = $null
  if ($haupt) { $gw = "$($haupt.IPv4DefaultGateway.NextHop)" }

  Bereich 'Verbindung' @(
    (P 'Aktive Verbindung' (T { if ($haupt) { "$($haupt.InterfaceAlias) ($($haupt.NetAdapter.InterfaceDescription))" } })),
    (P 'Art' (T { if ($haupt) { $haupt.NetAdapter.PhysicalMediaType } })),
    (P 'IPv4-Adresse' (T { if ($haupt) { $haupt.IPv4Address.IPAddress } })),
    (P 'Standardgateway' $gw),
    (P 'DNS-Server' (T { if ($haupt) { $haupt.DNSServer | Where-Object { $_.AddressFamily -eq 2 } | ForEach-Object { $_.ServerAddresses } } })),
    (P 'Netzwerkprofil' (T { if ($haupt) { "$($haupt.NetProfile.Name) ($($haupt.NetProfile.NetworkCategory))" } })),
    (P 'Geschwindigkeit' (T { if ($haupt) { $haupt.NetAdapter.LinkSpeed } })),
    (P 'MAC-Adresse' (T { if ($haupt) { $haupt.NetAdapter.MacAddress } }))
  )

  Bereich 'Alle aktiven Adapter' @(
    (P 'Adapter' (T { $cfg | ForEach-Object { "$($_.InterfaceAlias): $($_.IPv4Address.IPAddress)" } })),
    (P 'IPv6' (T { Get-NetIPAddress -AddressFamily IPv6 | Where-Object { $_.PrefixOrigin -ne 'WellKnown' -and $_.IPAddress -notlike 'fe80*' } | ForEach-Object { "$($_.IPAddress)  ($($_.InterfaceAlias))" } }))
  )

  $wlan = @{}
  try {
    netsh wlan show interfaces | ForEach-Object {
      if ($_ -match '^\s*(SSID|Signal|Radio type|Funktyp|Kanal|Channel)\s*:\s*(.+?)\s*$') { if (-not $wlan.ContainsKey($matches[1])) { $wlan[$matches[1]] = $matches[2] } }
    }
  } catch { }
  Bereich 'WLAN' @(
    (P 'Netzwerkname (SSID)' $wlan['SSID']),
    (P 'Signalstärke' $wlan['Signal']),
    (P 'Funktyp' (Erstes $wlan['Funktyp'] $wlan['Radio type'])),
    (P 'Kanal' (Erstes $wlan['Kanal'] $wlan['Channel']))
  )

  $vpnWort = 'VPN|AnyConnect|GlobalProtect|WireGuard|OpenVPN|Fortinet|Pulse|Zscaler|NordLynx|Check Point|SonicWall|TAP-Windows'
  Bereich 'VPN und Proxy' @(
    (P 'Windows-VPN-Verbindungen' (T { Get-VpnConnection | ForEach-Object { "$($_.Name): $($_.ConnectionStatus)" } })),
    (P 'VPN-Adapter aktiv' (T { Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and ($_.InterfaceDescription -match $vpnWort -or $_.Name -match $vpnWort) } | ForEach-Object { "$($_.Name) ($($_.InterfaceDescription))" } })),
    (P 'Proxy' (T { $i = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings'; if ($i.ProxyEnable -eq 1) { $i.ProxyServer } })),
    (P 'Proxy-Konfigurationsskript' (T { (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings').AutoConfigURL }))
  )

  Bereich 'Namen und Domäne' @(
    (P 'Rechnername' $env:COMPUTERNAME),
    (P 'Domäne (DNS)' $env:USERDNSDOMAIN),
    (P 'Anmeldeserver' $env:LOGONSERVER),
    (P 'DNS-Suffixe' (T { (Get-DnsClientGlobalSetting).SuffixSearchList })),
    (P 'Primäres DNS-Suffix' (T { (Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters').Domain }))
  )

  Write-Host 'Erreichbarkeit wird geprüft ...'
  Bereich 'Erreichbarkeit' @(
    (P 'Gateway antwortet auf Ping' $(if ($gw) { if (Test-Connection -ComputerName $gw -Count 1 -Quiet) { 'ja' } else { 'nein (kann auch gesperrt sein)' } } else { $null })),
    (P 'Namensauflösung (microsoft.com)' (T { if (Resolve-DnsName 'microsoft.com' -Type A -DnsOnly) { 'funktioniert' } else { 'fehlgeschlagen' } })),
    (P 'Microsoft-Anmeldung (login.microsoftonline.com:443)' (Port 'login.microsoftonline.com' 443)),
    (P 'Outlook online (outlook.office365.com:443)' (Port 'outlook.office365.com' 443)),
    (P 'Teams (teams.microsoft.com:443)' (Port 'teams.microsoft.com' 443)),
    (P 'OneDrive (onedrive.live.com:443)' (Port 'onedrive.live.com' 443))
  )

  $ergebnis = [ordered]@{
    typ = 'arbeitsplatz-netzwerk'
    version = 1
    erstellt = (Get-Date).ToString('s')
    rechner = $env:COMPUTERNAME
    bereiche = $bereiche
  }
  $json = $ergebnis | ConvertTo-Json -Depth 8 -Compress
  Set-Clipboard -Value $json
  Write-Host ''
  Write-Host 'Fertig. Die Angaben liegen in der Zwischenablage.' -ForegroundColor Green
  Write-Host 'Jetzt im Arbeitsplatz unter Informationen > Netzwerk und Verbindung einfügen (Strg+V).'
}

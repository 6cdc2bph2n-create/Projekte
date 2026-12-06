# Arbeitsplatz · Parameter auslesen
# Liest Angaben zu Benutzer, Konto, OneDrive, Ordnern und Rechner und legt sie in die Zwischenablage.
# Das Skript ändert nichts am System und sendet nichts. Läuft mit Windows PowerShell 5.1 und PowerShell 7.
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

  # --- Quellen ---
  $ad = $null
  try {
    $s = New-Object System.DirectoryServices.DirectorySearcher
    $s.Filter = "(&(objectCategory=person)(objectClass=user)(sAMAccountName=$env:USERNAME))"
    $s.ClientTimeout = New-TimeSpan -Seconds 6
    $s.ServerTimeLimit = New-TimeSpan -Seconds 6
    $ad = $s.FindOne()
  } catch { $ad = $null }
  function AD($n) { if ($ad -and $ad.Properties[$n].Count -gt 0) { return "$($ad.Properties[$n][0])" }; return $null }
  function ADDatum($n) {
    if ($ad -and $ad.Properties[$n].Count -gt 0) {
      $v = $ad.Properties[$n][0]
      if ($v -is [datetime]) { return $v.ToString('dd.MM.yyyy HH:mm') }
      try { if ([int64]$v -gt 0) { return [DateTime]::FromFileTime([int64]$v).ToString('dd.MM.yyyy HH:mm') } } catch { }
    }
    return $null
  }

  $dsreg = @{}
  try {
    dsregcmd /status | ForEach-Object {
      if ($_ -match '^\s*([A-Za-z][A-Za-z ]*?)\s*:\s*(.+?)\s*$') { if (-not $dsreg.ContainsKey($matches[1])) { $dsreg[$matches[1]] = $matches[2] } }
    }
  } catch { }

  $ident = $null
  try {
    $ident = Get-ChildItem 'HKCU:\Software\Microsoft\Office\16.0\Common\Identity\Identities' |
      ForEach-Object { Get-ItemProperty $_.PSPath } | Where-Object { $_.EmailAddress } | Select-Object -First 1
  } catch { }

  $odKonten = @()
  try {
    $odKonten = @(Get-ChildItem 'HKCU:\Software\Microsoft\OneDrive\Accounts' | ForEach-Object {
      $p = Get-ItemProperty $_.PSPath
      if ($p.UserFolder) { [pscustomobject]@{ Schluessel = $_.PSChildName; Email = $p.UserEmail; Ordner = $p.UserFolder; Name = $p.DisplayName } }
    })
  } catch { }
  $odGeschaeft = $odKonten | Where-Object { $_.Schluessel -like 'Business*' } | Select-Object -First 1
  $odPrivat = $odKonten | Where-Object { $_.Schluessel -eq 'Personal' } | Select-Object -First 1

  $upn = T { whoami /upn 2>$null }
  $os = Get-CimInstance Win32_OperatingSystem
  $cs = Get-CimInstance Win32_ComputerSystem
  $nt = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'
  $lokal = $null
  try { $lokal = Get-LocalUser -Name $env:USERNAME -ErrorAction Stop } catch { }

  # --- Benutzer ---
  $vorgesetzt = AD 'manager'
  if ($vorgesetzt -match '^CN=(.+?),(OU|CN|DC)=') { $vorgesetzt = $matches[1] -replace '\\,', ',' }
  $anzeigename = Erstes (AD 'displayname') $(if ($lokal) { $lokal.FullName }) $(try { ([ADSI]"WinNT://$env:USERDOMAIN/$env:USERNAME,user").FullName } catch { $null })
  Bereich 'Benutzer' @(
    (P 'Benutzername' $env:USERNAME),
    (P 'Anmeldename' (T { whoami })),
    (P 'Anzeigename' $anzeigename),
    (P 'E-Mail' (Erstes (AD 'mail') $(if ($ident) { $ident.EmailAddress }) $(if ($odGeschaeft) { $odGeschaeft.Email }) $upn)),
    (P 'Benutzerprinzipalname (UPN)' (Erstes $upn (AD 'userprincipalname'))),
    (P 'Abteilung' (AD 'department')),
    (P 'Funktion' (AD 'title')),
    (P 'Firma' (AD 'company')),
    (P 'Büro' (AD 'physicaldeliveryofficename')),
    (P 'Telefon' (AD 'telephonenumber')),
    (P 'Mobil' (AD 'mobile')),
    (P 'Vorgesetzte Person' $vorgesetzt),
    (P 'Personalnummer' (AD 'employeeid')),
    (P 'Sicherheitskennung (SID)' (T { [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value }))
  )

  # --- Konto und Anmeldung ---
  $pwdLokal = $null
  if ($lokal -and $lokal.PasswordLastSet) { $pwdLokal = $lokal.PasswordLastSet.ToString('dd.MM.yyyy HH:mm') }
  $konto = 'Lokales Konto'
  if ($dsreg['AzureAdJoined'] -eq 'YES' -and $dsreg['DomainJoined'] -eq 'YES') { $konto = 'Hybrid (Active Directory und Microsoft Entra ID)' }
  elseif ($dsreg['AzureAdJoined'] -eq 'YES') { $konto = 'Microsoft Entra ID' }
  elseif ($cs.PartOfDomain) { $konto = 'Active Directory' }
  Bereich 'Konto und Anmeldung' @(
    (P 'Kontotyp' $konto),
    (P 'Anmeldedomäne' $env:USERDOMAIN),
    (P 'DNS-Domäne' $env:USERDNSDOMAIN),
    (P 'Anmeldeserver' ($env:LOGONSERVER -replace '^\\\\', '')),
    (P 'Mandant (Tenant)' $dsreg['TenantName']),
    (P 'Mandanten-ID' $dsreg['TenantId']),
    (P 'Geräte-ID (Entra)' $dsreg['DeviceId']),
    (P 'Ausführendes Konto' $dsreg['Executing Account Name']),
    (P 'Passwort zuletzt geändert' (Erstes (ADDatum 'pwdlastset') $pwdLokal)),
    (P 'Letzte Anmeldung (AD)' (ADDatum 'lastlogontimestamp')),
    (P 'Konto angelegt' (ADDatum 'whencreated')),
    (P 'Anmeldeskript' (AD 'scriptpath')),
    (P 'Ausgeführt als Administrator' $(if (([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { 'ja' } else { 'nein' }))
  )

  # --- OneDrive ---
  $bibliotheken = T {
    Get-ChildItem 'HKCU:\Software\SyncEngines\Providers\OneDrive' | ForEach-Object {
      $p = Get-ItemProperty $_.PSPath
      if ($p.MountPoint -and $p.UrlNamespace -and $p.LibraryType -ne 'personal') { "$($p.MountPoint)  ($($p.UrlNamespace))" }
    }
  }
  Bereich 'OneDrive' @(
    (P 'OneDrive (Standard)' $env:OneDrive),
    (P 'OneDrive geschäftlich' (Erstes $env:OneDriveCommercial $(if ($odGeschaeft) { $odGeschaeft.Ordner }))),
    (P 'Konto geschäftlich' $(if ($odGeschaeft) { $odGeschaeft.Email })),
    (P 'Organisation' $(if ($odGeschaeft) { $odGeschaeft.Name })),
    (P 'OneDrive privat' (Erstes $env:OneDriveConsumer $(if ($odPrivat) { $odPrivat.Ordner }))),
    (P 'Konto privat' $(if ($odPrivat) { $odPrivat.Email })),
    (P 'Synchronisierte Bibliotheken' $bibliotheken)
  )

  # --- Ordner ---
  $downloads = T { (New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path }
  $heim = $null
  if ($env:HOMEDRIVE -and $env:HOMEPATH) { $heim = "$env:HOMEDRIVE$env:HOMEPATH" }
  Bereich 'Ordner' @(
    (P 'Benutzerprofil' $env:USERPROFILE),
    (P 'Desktop' ([Environment]::GetFolderPath('Desktop'))),
    (P 'Dokumente' ([Environment]::GetFolderPath('MyDocuments'))),
    (P 'Bilder' ([Environment]::GetFolderPath('MyPictures'))),
    (P 'Downloads' $downloads),
    (P 'Basisverzeichnis' $heim),
    (P 'Basisverzeichnis im Netz' (Erstes $env:HOMESHARE (AD 'homedirectory'))),
    (P 'AppData (Roaming)' $env:APPDATA),
    (P 'AppData (Lokal)' $env:LOCALAPPDATA),
    (P 'Temporärer Ordner' $env:TEMP)
  )

  # --- Laufwerke ---
  Bereich 'Laufwerke' @(
    (P 'Netzlaufwerke' (T { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=4' | ForEach-Object { "$($_.DeviceID)  $($_.ProviderName)" } })),
    (P 'Lokale Laufwerke' (T { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object { '{0}  {1:N0} GB frei von {2:N0} GB' -f $_.DeviceID, ($_.FreeSpace / 1GB), ($_.Size / 1GB) } }))
  )

  # --- Gruppen ---
  $gruppen = T {
    [System.Security.Principal.WindowsIdentity]::GetCurrent().Groups | ForEach-Object {
      try { $_.Translate([System.Security.Principal.NTAccount]).Value } catch { $_.Value }
    } | Where-Object { $_ -notmatch '^(NT AUTHORITY|NT-AUTORIT|Mandatory Label|Verbindliche Beschriftung|S-1-)' -and $_ -notmatch '^(LOCAL|LOKAL|CONSOLE LOGON|KONSOLENANMELDUNG|Everyone|Jeder)$' } | Sort-Object -Unique
  }
  Bereich 'Gruppen' @(
    (P 'Mitglied in' $gruppen)
  )

  # --- Rechner ---
  $osName = $os.Caption
  if ($nt.DisplayVersion) { $osName = "$osName $($nt.DisplayVersion)" }
  $build = $os.BuildNumber
  if ($nt.UBR) { $build = "$build.$($nt.UBR)" }
  $start = $null
  if ($os.LastBootUpTime) { $start = $os.LastBootUpTime.ToString('dd.MM.yyyy HH:mm') }
  Bereich 'Rechner' @(
    (P 'Computername' $env:COMPUTERNAME),
    (P 'Domäne oder Arbeitsgruppe' $cs.Domain),
    (P 'Betriebssystem' $osName),
    (P 'Build' $build),
    (P 'Hersteller' $cs.Manufacturer),
    (P 'Modell' $cs.Model),
    (P 'Seriennummer' (T { (Get-CimInstance Win32_BIOS).SerialNumber })),
    (P 'Prozessor' (T { (Get-CimInstance Win32_Processor | Select-Object -First 1).Name })),
    (P 'Arbeitsspeicher' $(if ($cs.TotalPhysicalMemory) { '{0:N0} GB' -f ($cs.TotalPhysicalMemory / 1GB) })),
    (P 'Letzter Neustart' $start),
    (P 'IP-Adressen' (T { Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | ForEach-Object { "$($_.IPAddress)  ($($_.InterfaceAlias))" } }))
  )

  # --- Software und Region ---
  $c2r = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration'
  Bereich 'Software und Region' @(
    (P 'Microsoft 365 / Office' $(if ($c2r.ProductReleaseIds) { $c2r.ProductReleaseIds })),
    (P 'Office-Version' $(if ($c2r.VersionToReport) { "$($c2r.VersionToReport) ($($c2r.Platform))" })),
    (P 'PowerShell' "$($PSVersionTable.PSVersion)"),
    (P 'Standarddrucker' (T { (Get-CimInstance Win32_Printer -Filter 'Default=TRUE').Name })),
    (P 'Drucker' (T { Get-CimInstance Win32_Printer | ForEach-Object { $_.Name } })),
    (P 'Region' (T { (Get-Culture).Name })),
    (P 'Anzeigesprache' (T { (Get-UICulture).Name })),
    (P 'Zeitzone' (T { (Get-TimeZone).DisplayName }))
  )

  $ergebnis = [ordered]@{
    typ = 'arbeitsplatz-parameter'
    version = 1
    erstellt = (Get-Date).ToString('s')
    rechner = $env:COMPUTERNAME
    bereiche = $bereiche
  }
  $json = $ergebnis | ConvertTo-Json -Depth 8 -Compress
  Set-Clipboard -Value $json
  Write-Host ''
  Write-Host 'Fertig. Die Angaben liegen in der Zwischenablage.' -ForegroundColor Green
  Write-Host 'Jetzt im Arbeitsplatz unter Informationen > Parameter einfügen (Strg+V).'
}

# Arbeitsplatz · Software und Updates auslesen
# Liest Windows-Stand, Updates, Sicherheit, Speicher und installierte Programme. Ergebnis kommt in die Zwischenablage.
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


  $os = Get-CimInstance Win32_OperatingSystem
  $cs = Get-CimInstance Win32_ComputerSystem
  $nt = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'

  function NeuStart {
    $g = @()
    if (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired') { $g += 'Windows Update' }
    if (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending') { $g += 'Systemkomponenten' }
    if ((Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager' -Name PendingFileRenameOperations -ErrorAction SilentlyContinue).PendingFileRenameOperations) { $g += 'ausstehende Dateiänderungen' }
    if ($g.Count -gt 0) { return 'ja: ' + ($g -join ', ') }
    return 'nein'
  }

  $win = "$($nt.ProductName) $($nt.DisplayVersion)"
  if ($nt.CurrentBuild) { $win += " (Build $($nt.CurrentBuild).$($nt.UBR))" }
  Bereich 'Windows' @(
    (P 'Version' $win),
    (P 'Installiert am' (T { $os.InstallDate.ToString('dd.MM.yyyy') })),
    (P 'Letzter Neustart' (T { $os.LastBootUpTime.ToString('dd.MM.yyyy HH:mm') })),
    (P 'Laufzeit seit Neustart' (T { $t = (Get-Date) - $os.LastBootUpTime; "$([int]$t.TotalDays) Tage, $($t.Hours) Std." })),
    (P 'Neustart nötig' (NeuStart))
  )

  Write-Host 'Updates werden abgefragt (kann bis zu einer Minute dauern) ...'
  $offen = $null
  try {
    $su = New-Object -ComObject Microsoft.Update.Session
    $such = $su.CreateUpdateSearcher()
    $r = $such.Search('IsInstalled=0 and IsHidden=0')
    $offen = @($r.Updates | ForEach-Object { $_.Title })
  } catch { $offen = $null }
  Bereich 'Updates' @(
    (P 'Offene Updates' $(if ($null -eq $offen) { $null } elseif ($offen.Count -eq 0) { 'keine' } else { ,$offen })),
    (P 'Zuletzt installiert' (T { Get-HotFix | Where-Object { $_.InstalledOn } | Sort-Object InstalledOn -Descending | Select-Object -First 8 | ForEach-Object { "$($_.HotFixID)  ($($_.InstalledOn.ToString('dd.MM.yyyy')))" } }))
  )

  $mp = $null
  try { $mp = Get-MpComputerStatus -ErrorAction Stop } catch { }
  $bl = $null
  try { $bl = (New-Object -ComObject Shell.Application).NameSpace("$env:SystemDrive").Self.ExtendedProperty('System.Volume.BitLockerProtection') } catch { }
  Bereich 'Sicherheit' @(
    (P 'Virenschutz (Defender) aktiv' $(if ($mp) { if ($mp.AntivirusEnabled) { 'ja' } else { 'nein' } })),
    (P 'Echtzeitschutz' $(if ($mp) { if ($mp.RealTimeProtectionEnabled) { 'an' } else { 'aus' } })),
    (P 'Virensignaturen vom' $(if ($mp) { $mp.AntivirusSignatureLastUpdated.ToString('dd.MM.yyyy HH:mm') })),
    (P 'Firewall' (T { Get-NetFirewallProfile | ForEach-Object { "$($_.Name): $(if ($_.Enabled) { 'an' } else { 'aus' })" } })),
    (P 'BitLocker (Systemlaufwerk)' $(if ($null -ne $bl) { switch ([int]$bl) { 1 { 'aktiv' } 2 { 'nicht aktiv' } default { "Status $bl laut Windows" } } }))
  )

  Bereich 'Hardware und Speicher' @(
    (P 'Hersteller und Modell' (T { "$($cs.Manufacturer) $($cs.Model)" })),
    (P 'Seriennummer' (T { (Get-CimInstance Win32_BIOS).SerialNumber })),
    (P 'Prozessor' (T { (Get-CimInstance Win32_Processor | Select-Object -First 1).Name })),
    (P 'Arbeitsspeicher' (T { "$([math]::Round($cs.TotalPhysicalMemory / 1GB)) GB" })),
    (P 'Laufwerke' (T { Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object { "$($_.DeviceID) $([math]::Round($_.FreeSpace / 1GB)) GB frei von $([math]::Round($_.Size / 1GB)) GB" } }))
  )

  $pfade = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*', 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*'
  $progs = @(Get-ItemProperty $pfade | Where-Object { $_.DisplayName -and -not $_.SystemComponent -and $_.DisplayName -notmatch '^(KB\d+|Update for|Security Update)' } |
    ForEach-Object { if ($_.DisplayVersion) { "$($_.DisplayName)  $($_.DisplayVersion)" } else { "$($_.DisplayName)" } } | Sort-Object -Unique)
  Bereich 'Installierte Programme' @(
    (P "Programme ($($progs.Count))" $(if ($progs.Count -gt 0) { ,$progs }))
  )

  $ergebnis = [ordered]@{
    typ = 'arbeitsplatz-software'
    version = 1
    erstellt = (Get-Date).ToString('s')
    rechner = $env:COMPUTERNAME
    bereiche = $bereiche
  }
  $json = $ergebnis | ConvertTo-Json -Depth 8 -Compress
  Set-Clipboard -Value $json
  Write-Host ''
  Write-Host 'Fertig. Die Angaben liegen in der Zwischenablage.' -ForegroundColor Green
  Write-Host 'Jetzt im Arbeitsplatz unter Informationen > Software und Updates einfügen (Strg+V).'
}

# Startet das Folienportal unter http://localhost:8765 und öffnet den Browser.
# Keine Installation nötig. Beenden: dieses Fenster schließen oder Strg+C.
$ErrorActionPreference = 'Stop'
$port = 8765
$root = $PSScriptRoot
$prefix = "http://localhost:$port/"

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add($prefix)
try { $listener.Start() } catch {
  Write-Host "Port $port ist belegt. Läuft das Folienportal schon? Dann einfach $prefix im Browser öffnen." -ForegroundColor Yellow
  Start-Process $prefix
  Read-Host 'Enter zum Schließen'
  exit 1
}
Write-Host "Folienportal läuft unter $prefix  (Fenster offen lassen, Strg+C beendet)" -ForegroundColor Green
Start-Process $prefix

$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.mjs' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json'; '.ico' = 'image/x-icon' }

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $res = $ctx.Response
  try {
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($path -eq '' -or $path -eq 'index.html') { $path = 'Folienportal.html' }
    $file = [IO.Path]::GetFullPath((Join-Path $root $path))
    if (-not $file.StartsWith($root) -or -not (Test-Path $file -PathType Leaf) -or $path -like '*.ps1' -or $path -like '*.cmd') {
      $res.StatusCode = 404
    } else {
      $ext = [IO.Path]::GetExtension($file).ToLower()
      $res.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Cache-Control', 'no-cache')
      $bytes = [IO.File]::ReadAllBytes($file)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    }
  } catch { $res.StatusCode = 500 } finally { $res.Close() }
}

@echo off
rem Startet die Browser-Oberflaeche des Terminplaners.
rem Demo ohne Microsoft 365:  Start-Terminplaner.cmd -Demo
cd /d "%~dp0"
where pwsh >nul 2>nul
if %errorlevel%==0 (
  pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0Oberflaeche.ps1" %*
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Oberflaeche.ps1" %*
)
if errorlevel 1 pause

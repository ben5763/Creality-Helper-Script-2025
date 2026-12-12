@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul
title K1C CFS-C -> OrcaSlicer Filament Exporter

set "PRINTER_IP=__IP__"
set "CFG_PATH=__ORCA_PATH__"

echo ========================================================
echo   K1C CFS-C -^> OrcaSlicer Filament Exporter
echo   Printer: http://!PRINTER_IP!:8088
echo ========================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ip = '__IP__'; $rawCfg = '__ORCA_PATH__'.Trim(); " ^
  "$cfg = [Environment]::ExpandEnvironmentVariables($rawCfg); " ^
  "$url = 'http://' + $ip + ':8088/api/export_orca_json'; " ^
  "try { $resp = Invoke-RestMethod -Uri $url -TimeoutSec 8 } catch { Write-Host ('Fehler beim Abruf vom K1C: ' + $_.Exception.Message) -ForegroundColor Red; exit 1 }; " ^
  "if(-not $resp.ok -or -not $resp.files -or $resp.files.Count -eq 0){ Write-Host 'Keine eigenen Filamentprofile gefunden.' -ForegroundColor Yellow; exit 0 }; " ^
  "$targetDir = ''; " ^
  "if($cfg -ne '' -and (Test-Path -LiteralPath $cfg -PathType Container)){ " ^
  "  $clean = $cfg.TrimEnd('\','/'); " ^
  "  if($clean -match '\\filament$'){ $targetDir = $clean } " ^
  "  elseif($clean -match '\\OrcaSlicer\\user$'){ " ^
  "    $sub = Get-ChildItem -LiteralPath $clean -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'filament') } | Sort-Object LastWriteTime -Descending | Select-Object -First 1; " ^
  "    if($sub){ $targetDir = Join-Path $sub.FullName 'filament' } else { $targetDir = Join-Path $clean 'K1C_CFS_Filaments' } " ^
  "  } else { $targetDir = Join-Path $clean 'K1C_CFS_Filaments' } " ^
  "} else { " ^
  "  if($rawCfg -ne ''){ Write-Host ('Hinterlegter Pfad nicht gefunden: ' + $cfg) -ForegroundColor Yellow }; " ^
  "  Add-Type -AssemblyName System.Windows.Forms; " ^
  "  $dlg = New-Object System.Windows.Forms.FolderBrowserDialog; " ^
  "  $dlg.Description = 'Zielordner waehlen (Unterordner K1C_CFS_Filaments wird automatisch erstellt)'; " ^
  "  $dlg.ShowNewFolderButton = $true; " ^
  "  if($dlg.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK){ Write-Host 'Abgebrochen.'; exit 0 }; " ^
  "  $targetDir = Join-Path $dlg.SelectedPath 'K1C_CFS_Filaments'; " ^
  "}; " ^
  "New-Item -ItemType Directory -Path $targetDir -Force | Out-Null; " ^
  "$utf8NoBom = New-Object System.Text.UTF8Encoding($false); " ^
  "foreach($f in $resp.files){ " ^
  "  $outPath = Join-Path $targetDir $f.filename; " ^
  "  [System.IO.File]::WriteAllText($outPath, $f.content, $utf8NoBom); " ^
  "  Write-Host ('  [OK] ' + $f.filename) -ForegroundColor Green; " ^
  "}; " ^
  "Write-Host ('`nFertig! ' + $resp.files.Count + ' Profil(e) gespeichert in: ' + $targetDir) -ForegroundColor Cyan; " ^
  "Start-Process explorer.exe $targetDir"

echo.
pause

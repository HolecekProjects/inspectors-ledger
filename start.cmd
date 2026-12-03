@echo off
rem Spusteni Inspector's Ledger (tahák pro Papers, Please) na http://localhost:4321 – dvojklik staci.
rem Zavreni tohoto okna server zastavi.
chcp 65001 >nul
title Inspector's Ledger (localhost:4321)
cd /d "%~dp0"
set "URL=http://localhost:4321/"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js neni nainstalovany. Stahni verzi 22.23 nebo novejsi z https://nodejs.org/ a spust znovu.
  pause
  exit /b 1
)

rem Uz bezi? Jen otevri prohlizec.
powershell -NoProfile -Command "try { Invoke-WebRequest '%URL%' -UseBasicParsing -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if not errorlevel 1 (
  start "" "%URL%"
  exit /b 0
)

if not exist node_modules (
  echo Prvni spusteni: instaluji zavislosti, chvili to potrva...
  call npm install
  if errorlevel 1 (
    echo Instalace selhala.
    pause
    exit /b 1
  )
)

rem Az server odpovi, otevri prohlizec (na pozadi).
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 180; $i++) { try { Invoke-WebRequest '%URL%' -UseBasicParsing -TimeoutSec 2 | Out-Null; Start-Process '%URL%'; break } catch { Start-Sleep -Seconds 1 } }"

echo Spoustim tahak na %URL%  (zavrenim okna ho zastavis)
call npm run dev
pause

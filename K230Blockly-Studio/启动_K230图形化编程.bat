@echo off
chcp 65001 >nul
title K230Blockly Studio v3.2
setlocal

set "BASE_DIR=%~dp0"
set "PORT=18230"
set "URL=http://127.0.0.1:%PORT%/?v=32"

echo [1/3] Starting K230Blockly Studio v3.2 local offline server...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*server.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1

start "" /B powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%BASE_DIR%server.ps1" -Port %PORT%

echo [2/3] Waiting for local server http://127.0.0.1:%PORT%/ to be ready...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ok=$false; for($i=0;$i -lt 32;$i++){ try { $c=New-Object System.Net.Sockets.TcpClient('127.0.0.1',%PORT%); $c.Close(); $ok=$true; break } catch { Start-Sleep -Milliseconds 250 } }; if(-not $ok){ exit 1 }"
if errorlevel 1 (
    echo [ERROR] Local server did not start on port %PORT%. Opening file directly as fallback...
    start "" "%BASE_DIR%app\index.html"
    pause
    exit /b 1
)

echo [3/3] Opening K230Blockly Studio desktop window...
set "EDGE1=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
set "EDGE2=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
set "CHROME1=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "CHROME2=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"

if exist "%EDGE1%" (
    start "" "%EDGE1%" --app=%URL% --window-size=1480,920
    exit /b 0
)
if exist "%EDGE2%" (
    start "" "%EDGE2%" --app=%URL% --window-size=1480,920
    exit /b 0
)
if exist "%CHROME1%" (
    start "" "%CHROME1%" --app=%URL% --window-size=1480,920
    exit /b 0
)
if exist "%CHROME2%" (
    start "" "%CHROME2%" --app=%URL% --window-size=1480,920
    exit /b 0
)

start "" "%URL%"
exit /b 0

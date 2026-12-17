@echo off
setlocal
cd /d "%~dp0.."

echo [1/3] Checking local server on http://127.0.0.1:8764 ...
powershell -NoProfile -Command "try { $null = Invoke-WebRequest -Uri 'http://127.0.0.1:8764/index.html' -UseBasicParsing -TimeoutSec 2; exit 0 } catch { exit 1 }"
if errorlevel 1 (
  echo Starting local HTTP server on port 8764...
  start "MocRang-HTTP-8764" /min cmd /c "python -m http.server 8764 --bind 127.0.0.1"
  timeout /t 2 /nobreak >nul
)

set "OUT=%TEMP%\lighthouse-moc-rang"
if not exist "%OUT%" mkdir "%OUT%"

echo [2/3] Running Lighthouse on index.html and thuong-ca.html...
call npx --yes lighthouse "http://127.0.0.1:8764/index.html" --output=html --output-path="%OUT%\index-report.html" --chrome-flags="--headless=new" --quiet
call npx --yes lighthouse "http://127.0.0.1:8764/thuong-ca.html" --output=html --output-path="%OUT%\thuong-ca-report.html" --chrome-flags="--headless=new" --quiet

echo [3/3] Opening Lighthouse reports...
start "" "%OUT%\index-report.html"
start "" "%OUT%\thuong-ca-report.html"
echo Done! Reports saved in %OUT%
pause

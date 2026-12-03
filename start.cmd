@echo off
cd /d "%~dp0"
echo Starting buzhuang-pingxiang...
echo Open http://127.0.0.1:4173 after the server starts.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 18+ is required. Install it from https://nodejs.org/
  pause
  exit /b 1
)
node serve.mjs
pause

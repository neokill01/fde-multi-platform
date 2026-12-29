@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 24.23.0 from https://nodejs.org/en/download/
  pause
  exit /b 1
)
node scripts\local\start.mjs
pause

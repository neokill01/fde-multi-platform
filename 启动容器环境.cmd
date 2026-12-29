@echo off
cd /d "%~dp0"
docker info >nul 2>nul
if errorlevel 1 (
  echo Please install and start Docker Desktop first.
  pause
  exit /b 1
)
docker compose -f infra/development/compose.yml up --build -d --wait --wait-timeout 300
if errorlevel 1 (
  echo Startup failed. Please check the messages above.
  pause
  exit /b 1
)
start "" http://localhost:5173
pause

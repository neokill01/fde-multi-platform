@echo off
cd /d "%~dp0"
docker compose -f infra/development/compose.yml stop
pause

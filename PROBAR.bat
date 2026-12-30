@echo off
cd /d "%~dp0"
start "" http://localhost:8080
node probar-local.js
pause

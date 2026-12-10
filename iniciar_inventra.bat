@echo off
cd /d "%~dp0"
start "Servidor Datos INVENTRA" cmd /k "npm run server"
timeout /t 2 /nobreak >nul
start "Interfaz Web INVENTRA" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
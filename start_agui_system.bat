@echo off
echo ================================================
echo   AG-UI Customer Support System
echo   Quick Start Script
echo ================================================
echo.

echo [1/2] Starting Backend Server...
start cmd /k "cd /d %~dp0 && python ag_ui_server.py"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend Dev Server...
start cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ================================================
echo   Servers Starting...
echo ================================================
echo.
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:5173
echo.
echo   Wait a few seconds then open:
echo   http://localhost:5173
echo.
echo   Press any key to exit this window...
pause >nul

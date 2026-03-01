@echo off
REM Balsuraksha_Ai - Quick Start (assumes dependencies already installed)

echo.
echo ======================================
echo Balsuraksha_Ai - Quick Start
echo ======================================
echo.

REM Start backend in one window
start "Balsuraksha_Ai - Flask Backend" cmd /k "cd backend && python app.py"

REM Start frontend in another window
start "Balsuraksha_Ai - React Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Servers starting...
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173 (or http://localhost:3000)
echo.
echo Opening frontend in browser...
timeout /t 3 >nul
start http://localhost:5173

echo.
echo Servers launched in separate windows. Close either window to stop that server.

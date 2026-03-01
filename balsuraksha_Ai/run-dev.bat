@echo off
REM Balsuraksha_Ai - React + Flask Development Server Launcher
REM This script starts both backend (Flask) and frontend (React) servers

echo.
echo ======================================
echo Balsuraksha_Ai - Development Server
echo ======================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please download from https://nodejs.org
    pause
    exit /b 1
)

REM Check if Python is installed
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed!
    echo Please download from https://www.python.org
    pause
    exit /b 1
)

echo [1/4] Installing backend dependencies...
cd backend
pip install -r requirements.txt >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Failed to install Python dependencies
    pause
    exit /b 1
)
cd ..

echo [2/4] Installing frontend dependencies...
cd frontend
call npm install >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Failed to install Node dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo ======================================
echo Setup Complete!
echo ======================================
echo.
echo Starting servers...
echo.

REM Start backend in one window
start "Balsuraksha_Ai - Flask Backend" cmd /k "cd backend && python app.py"

REM Start frontend in another window
start "Balsuraksha_Ai - React Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ======================================
echo Servers Starting...
echo ======================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173 (or http://localhost:3000)
echo.
echo Opening frontend in browser...
timeout /t 3 >nul
start http://localhost:5173

echo.
echo Press any key to exit this window...
pause

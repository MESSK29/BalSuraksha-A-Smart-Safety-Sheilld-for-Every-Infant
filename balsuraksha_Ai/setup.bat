@echo off
REM Balsuraksha_Ai - React + Flask Quick Start Script for Windows

echo.
echo ======================================
echo Balsuraksha_Ai - Auth System Setup
echo React + Flask Version
echo ======================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed!
    echo Please download and install Python from https://www.python.org
    pause
    exit /b 1
)
echo [1/3] Python found: 
python --version
echo.

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js/npm is not installed!
    echo Please download and install Node.js from https://nodejs.org
    pause
    exit /b 1
)
echo [2/3] npm found: 
npm --version
echo.

REM Install backend dependencies
echo [3/3] Installing backend Python dependencies...
cd backend
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..
echo ✅ Backend dependencies installed!
echo.

REM Install frontend dependencies
echo [4/4] Installing frontend npm packages...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)
cd ..
echo ✅ Frontend dependencies installed!
echo.

echo ======================================
echo Setup Complete! Ready to run
echo ======================================
echo.
echo Next Steps:
echo.
echo Terminal 1 - Start Flask Backend:
echo   cd backend
echo   python app.py
echo.
echo Terminal 2 - Start React Frontend:
echo   cd frontend
echo   npm run dev
echo.
echo Browser will open automatically at:
echo   http://localhost:3000
echo.
echo ======================================
echo.

pause


#!/bin/bash
# Balsuraksha_Ai - React + Flask Setup Script

echo ""
echo "======================================"
echo "Balsuraksha_Ai - Auth System Setup"
echo "======================================"
echo ""

# Check Python
echo "[1/3] Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed!"
    echo "Please download and install Python from https://www.python.org"
    exit 1
fi
echo "✅ Python 3 found: $(python3 --version)"
echo ""

# Setup Backend
echo "[2/3] Installing backend dependencies..."
cd backend
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install backend dependencies"
    exit 1
fi
cd ..
echo "✅ Backend dependencies installed!"
echo ""

# Setup Frontend
echo "[3/3] Installing frontend dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install frontend dependencies"
    exit 1
fi
cd ..
echo "✅ Frontend dependencies installed!"
echo ""

echo "======================================"
echo "Setup Complete!"
echo "======================================"
echo ""
echo "Terminal 1 - Start Backend:"
echo "  cd backend"
echo "  python3 app.py"
echo ""
echo "Terminal 2 - Start Frontend:"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "Then open: http://localhost:3000"
echo ""
echo "======================================"
echo ""

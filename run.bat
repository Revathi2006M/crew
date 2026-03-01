@echo off
echo ========================================
echo Network Intrusion Detection System
echo ========================================
echo.

echo Checking for Python installation...
python --version >nul 2>&1
if %errorlevel% == 0 (
    echo Python is installed!
    echo.
    echo Starting Network Intrusion Detection System...
    cd server
    echo Installing Python dependencies...
    pip install -r requirements.txt
    echo.
    echo Starting Flask backend...
    python app.py
) else (
    echo Python is not installed!
    echo.
    echo Please install Python first:
    echo 1. Open Microsoft Store
    echo 2. Search for "Python"
    echo 3. Install "Python 3.11" or latest version
    echo 4. Restart this command prompt
    echo.
    echo Or download from: https://python.org/downloads
    echo.
    echo After installing Python, run this script again.
    pause
)

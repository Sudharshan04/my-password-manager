@echo off
cd /d "D:\my-password-manager\PersonalPasswordManager"

title Personal Password Manager
echo ========================================
echo   Personal Password Manager
echo ========================================
echo.

:: Install dependencies if missing
if not exist "node_modules" (
    echo [1/3] Installing dependencies...
    npm install
    echo.
)

:: Build frontend if missing
if not exist "frontend\build\index.html" (
    echo [2/3] Building frontend...
    call npm run build
    echo.
)

:: Launch Electron (production mode - loads built files, not localhost)
echo [3/3] Launching Personal Password Manager...
start "" "node_modules\.bin\electron.cmd" .

echo.
echo App is launching. You can close this window.

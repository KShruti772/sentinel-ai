@echo off
REM SentinelAI Production Startup Script
REM Starts both backend and frontend servers

setlocal enabledelayedexpansion

echo.
echo ========================================
echo   SentinelAI Production Startup
echo ========================================
echo.

set BACKEND_DIR=D:\Belagavi\backend
set FRONTEND_DIR=D:\Belagavi\sentinel-ai\frontend

echo [1/4] Checking system requirements...
where python >nul 2>nul
if errorlevel 1 (
    echo  X Python not found in PATH
    goto error
) else (
    for /f "tokens=*" %%i in ('python --version') do (
        echo  ^ %%i
    )
)

where npm >nul 2>nul
if errorlevel 1 (
    echo  X npm not found in PATH
    goto error
) else (
    for /f "tokens=*" %%i in ('npm --version') do (
        echo  ^ Node %%i
    )
)

echo.
echo [2/4] Installing backend dependencies...
cd /d %BACKEND_DIR%
pip install -q -r requirements.txt
if errorlevel 1 (
    echo  X Failed to install backend dependencies
    goto error
) else (
    echo  ^ Backend dependencies ready
)

echo.
echo [3/4] Installing frontend dependencies...
cd /d %FRONTEND_DIR%
call npm install --silent
if errorlevel 1 (
    echo  X Failed to install frontend dependencies
    goto error
) else (
    echo  ^ Frontend dependencies ready
)

echo.
echo [4/4] Starting servers...
echo.
echo ========================================
echo   Servers Starting...
echo ========================================
echo.
echo  Backend: http://0.0.0.0:8000
echo  Frontend: http://localhost:5173
echo  Dashboard: http://localhost:5173
echo.
echo  [ Press Ctrl+C to stop all services ]
echo.
echo ========================================
echo.

REM Start backend in new window
start "SentinelAI Backend" cmd /k "cd /d %BACKEND_DIR% && python run.py"
timeout /t 2 /nobreak

REM Start frontend in new window
start "SentinelAI Frontend" cmd /k "cd /d %FRONTEND_DIR% && npm run dev"

REM Wait a moment then open browser
timeout /t 5 /nobreak
start http://localhost:5173

echo.
echo ✓ Both servers started!
echo ✓ Dashboard opened in browser
echo.
pause
exit /b 0

:error
echo.
echo X Error: Missing dependencies or setup issue
echo.
echo Please ensure:
echo  - Python 3.8+ is installed and in PATH
echo  - Node.js and npm are installed
echo  - You have internet connection for package downloads
echo.
pause
exit /b 1

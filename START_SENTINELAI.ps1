# SentinelAI Production Startup Script (PowerShell)
# Run with: powershell -ExecutionPolicy Bypass -File START_SENTINELAI.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SentinelAI Production Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$BACKEND_DIR = "D:\Belagavi\backend"
$FRONTEND_DIR = "D:\Belagavi\sentinel-ai\frontend"

# Check requirements
Write-Host "[1/4] Checking system requirements..." -ForegroundColor Yellow

$pythonCheck = Get-Command python -ErrorAction SilentlyContinue
if (-not $pythonCheck) {
    Write-Host "  X Python not found in PATH" -ForegroundColor Red
    exit 1
}
$pythonVersion = & python --version 2>&1
Write-Host "  ✓ $pythonVersion" -ForegroundColor Green

$npmCheck = Get-Command npm -ErrorAction SilentlyContinue
if (-not $npmCheck) {
    Write-Host "  X npm not found in PATH" -ForegroundColor Red
    exit 1
}
$npmVersion = & npm --version
Write-Host "  ✓ npm $npmVersion" -ForegroundColor Green

# Install backend dependencies
Write-Host ""
Write-Host "[2/4] Installing backend dependencies..." -ForegroundColor Yellow
Push-Location $BACKEND_DIR
& pip install -q -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "  X Failed to install backend dependencies" -ForegroundColor Red
    Pop-Location
    exit 1
}
Write-Host "  ✓ Backend dependencies ready" -ForegroundColor Green
Pop-Location

# Install frontend dependencies
Write-Host ""
Write-Host "[3/4] Installing frontend dependencies..." -ForegroundColor Yellow
Push-Location $FRONTEND_DIR
& npm install --silent 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "  X Failed to install frontend dependencies" -ForegroundColor Red
    Pop-Location
    exit 1
}
Write-Host "  ✓ Frontend dependencies ready" -ForegroundColor Green
Pop-Location

# Start servers
Write-Host ""
Write-Host "[4/4] Starting servers..." -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Servers Starting..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Backend:  http://0.0.0.0:8000" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Dashboard: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "  [ Press Ctrl+C to stop all services ]" -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Start backend
$backendJob = Start-Job -ScriptBlock {
    param($dir)
    Set-Location $dir
    & python run.py
} -ArgumentList $BACKEND_DIR -Name "SentinelAI-Backend"

# Wait for backend to start
Start-Sleep -Seconds 2

# Start frontend
$frontendJob = Start-Job -ScriptBlock {
    param($dir)
    Set-Location $dir
    & npm run dev
} -ArgumentList $FRONTEND_DIR -Name "SentinelAI-Frontend"

# Wait for frontend to start
Start-Sleep -Seconds 3

# Open browser
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "✓ Both servers started!" -ForegroundColor Green
Write-Host "✓ Dashboard opened in browser" -ForegroundColor Green
Write-Host ""
Write-Host "Active jobs:" -ForegroundColor Yellow
Get-Job | Format-Table Name, State -HideTableHeaders

Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Host ""

# Keep script running
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
}
finally {
    Write-Host ""
    Write-Host "Stopping services..." -ForegroundColor Yellow
    Get-Job | Stop-Job
    Get-Job | Remove-Job
    Write-Host "✓ All services stopped" -ForegroundColor Green
}

# Start Backend Server
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SciCollab - Starting Backend Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is running
Write-Host "Checking MongoDB status..." -ForegroundColor Yellow
$mongoService = Get-Service MongoDB -ErrorAction SilentlyContinue
$mongoProcess = Get-Process mongod -ErrorAction SilentlyContinue

if ($mongoService -and $mongoService.Status -eq "Running") {
    Write-Host "✓ MongoDB service is running" -ForegroundColor Green
} elseif ($mongoProcess) {
    Write-Host "✓ MongoDB process is running" -ForegroundColor Green
} else {
    Write-Host "⚠ MongoDB is not running!" -ForegroundColor Red
    Write-Host "  Please start MongoDB first:" -ForegroundColor Yellow
    Write-Host "    Option 1: net start MongoDB" -ForegroundColor White
    Write-Host "    Option 2: mongod" -ForegroundColor White
    Write-Host ""
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne "y") {
        exit 1
    }
}

Write-Host ""
Write-Host "Starting backend server on port 5000..." -ForegroundColor Yellow
Write-Host ""

Set-Location server
npm run dev

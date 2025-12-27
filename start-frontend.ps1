# Start Frontend Server
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SciCollab - Starting Frontend Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Starting frontend development server..." -ForegroundColor Yellow
Write-Host "This will open on http://localhost:5173" -ForegroundColor White
Write-Host ""

Set-Location client
npm run dev

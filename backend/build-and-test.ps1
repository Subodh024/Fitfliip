# FitFlip Build and Test Script
# This script will build the project and run basic tests

Write-Host "=== FitFlip Build and Test Script ===" -ForegroundColor Green
Write-Host ""

# Step 1: Clean and build
Write-Host "Step 1: Cleaning and building project..." -ForegroundColor Yellow
try {
    Write-Host "Running Maven clean..." -ForegroundColor Cyan
    & ./mvnw.cmd clean
    
    Write-Host "Running Maven compile..." -ForegroundColor Cyan
    & ./mvnw.cmd compile
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Build successful!" -ForegroundColor Green
    } else {
        Write-Host "✗ Build failed with exit code: $LASTEXITCODE" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Build failed with error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 2: Check if application is running
Write-Host ""
Write-Host "Step 2: Checking if application is running..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-RestMethod -Uri "http://localhost:8080/actuator/health" -Method Get -TimeoutSec 5
    Write-Host "✓ Application is already running" -ForegroundColor Green
} catch {
    Write-Host "⚠ Application is not running. You may need to start it manually." -ForegroundColor Yellow
    Write-Host "To start the application, run: ./mvnw.cmd spring-boot:run" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "=== Build Complete ===" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. If the application is not running, start it with: ./mvnw.cmd spring-boot:run" -ForegroundColor Cyan
Write-Host "2. Run the debugging script: ./debug-photo-upload.ps1" -ForegroundColor Cyan
Write-Host "3. Check the logs: Get-Content logs/fitflip-backend.log -Tail 20" -ForegroundColor Cyan


# Simple Photo Upload Test Script

Write-Host "=== FitFlip Photo Upload Test ===" -ForegroundColor Green

# Check if application is running
Write-Host "Checking application status..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-RestMethod -Uri "http://localhost:8080/actuator/health" -Method Get
    Write-Host "✓ Application is running - Status: $($healthResponse.status)" -ForegroundColor Green
} catch {
    Write-Host "✗ Application is not running" -ForegroundColor Red
    Write-Host "Please start with: ./mvnw.cmd spring-boot:run" -ForegroundColor Yellow
    exit 1
}

# Create test image
$testImagePath = "test-image.png"
$base64Image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
$bytes = [System.Convert]::FromBase64String($base64Image)
[System.IO.File]::WriteAllBytes($testImagePath, $bytes)
Write-Host "✓ Created test image" -ForegroundColor Green

# Test upload
Write-Host "Testing photo upload..." -ForegroundColor Yellow
try {
    $form = @{
        file = Get-Item $testImagePath
    }
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/idm-vton/user/1/photo" -Method Post -Form $form
    Write-Host "✓ Upload successful!" -ForegroundColor Green
    Write-Host "Response: $($response | ConvertTo-Json)" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Upload failed" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Cleanup
Remove-Item $testImagePath -ErrorAction SilentlyContinue
Write-Host "✓ Test complete" -ForegroundColor Green


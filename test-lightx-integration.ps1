# Test LightX Integration
Write-Host "Testing LightX Integration..." -ForegroundColor Green

# Wait for application to start
Write-Host "Waiting for application to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Test health endpoint
Write-Host "Testing health endpoint..." -ForegroundColor Cyan
try {
    $healthResponse = Invoke-WebRequest -Uri "http://localhost:8080/api/health" -Method Get
    Write-Host "Health check: $($healthResponse.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "Health check failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test photo upload endpoint (if user exists)
Write-Host "Testing photo upload endpoint..." -ForegroundColor Cyan
try {
    # Create a test image file (1x1 pixel PNG)
    $testImageBytes = [Convert]::FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
    $testImagePath = "test-image.png"
    [System.IO.File]::WriteAllBytes($testImagePath, $testImageBytes)
    
    # Test upload (assuming user ID 1 exists)
    $form = @{
        userImage = Get-Item $testImagePath
    }
    
    $uploadResponse = Invoke-WebRequest -Uri "http://localhost:8080/api/vton/user/1/photo" -Method Post -Form $form
    Write-Host "Photo upload test: $($uploadResponse.StatusCode)" -ForegroundColor Green
    
    # Clean up test file
    Remove-Item $testImagePath -ErrorAction SilentlyContinue
    
} catch {
    Write-Host "Photo upload test failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "LightX integration test completed!" -ForegroundColor Green

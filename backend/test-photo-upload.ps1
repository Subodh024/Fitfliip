# PowerShell script to test photo upload functionality
# Make sure PostgreSQL is running and backend is started

Write-Host "Testing Photo Upload Functionality..." -ForegroundColor Green

# Test 1: Check if backend is running
Write-Host "`n1. Checking if backend is running..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/health" -Method GET -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Backend is running" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Backend is not running. Please start it with: mvn spring-boot:run" -ForegroundColor Red
    exit 1
}

# Test 2: Check if users exist
Write-Host "`n2. Checking if test users exist..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/users" -Method GET -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✓ Users endpoint is accessible" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Users endpoint not accessible. Check database connection." -ForegroundColor Red
}

# Test 3: Create a test image file
Write-Host "`n3. Creating test image file..." -ForegroundColor Yellow
$testImagePath = "test-image.jpg"
if (-not (Test-Path $testImagePath)) {
    # Create a simple 1x1 pixel JPEG file for testing
    $bytes = [byte[]](0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12, 0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20, 0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29, 0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32, 0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x11, 0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01, 0xFF, 0xC4, 0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x08, 0xFF, 0xC4, 0x00, 0x14, 0x10, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xFF, 0xDA, 0x00, 0x0C, 0x03, 0x01, 0x00, 0x02, 0x11, 0x03, 0x11, 0x00, 0x3F, 0x00, 0x00, 0xFF, 0xD9)
    [System.IO.File]::WriteAllBytes($testImagePath, $bytes)
    Write-Host "✓ Test image created: $testImagePath" -ForegroundColor Green
} else {
    Write-Host "✓ Test image already exists: $testImagePath" -ForegroundColor Green
}

# Test 4: Test photo upload
Write-Host "`n4. Testing photo upload for user ID 1..." -ForegroundColor Yellow
try {
    $form = @{
        file = Get-Item $testImagePath
    }
    
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/idm-vton/user/1/photo" -Method POST -Form $form -TimeoutSec 30
    
    if ($response.StatusCode -eq 200) {
        $result = $response.Content | ConvertFrom-Json
        Write-Host "✓ Photo upload successful!" -ForegroundColor Green
        Write-Host "  User ID: $($result.userId)" -ForegroundColor Cyan
        Write-Host "  Photo URL: $($result.photoUrl)" -ForegroundColor Cyan
        
        # Test 5: Verify file exists
        Write-Host "`n5. Verifying uploaded file..." -ForegroundColor Yellow
        $fileName = $result.photoUrl.Split('/')[-1]
        $filePath = "storage/users/$fileName"
        if (Test-Path $filePath) {
            Write-Host "✓ File exists on disk: $filePath" -ForegroundColor Green
        } else {
            Write-Host "✗ File not found on disk: $filePath" -ForegroundColor Red
        }
    } else {
        Write-Host "✗ Photo upload failed with status: $($response.StatusCode)" -ForegroundColor Red
        Write-Host "Response: $($response.Content)" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Photo upload failed with error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response body: $responseBody" -ForegroundColor Red
    }
}

# Cleanup
Write-Host "`n6. Cleaning up test file..." -ForegroundColor Yellow
if (Test-Path $testImagePath) {
    Remove-Item $testImagePath
    Write-Host "✓ Test file cleaned up" -ForegroundColor Green
}

Write-Host "`nPhoto upload test completed!" -ForegroundColor Green

# FitFlip Photo Upload Debugging Script - Simple Version
# Run this script to systematically debug the photo upload 500 error

Write-Host "=== FitFlip Photo Upload Debugging Script ===" -ForegroundColor Green
Write-Host ""

# Step 1: Check if application is running
Write-Host "Step 1: Checking application status..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-RestMethod -Uri "http://localhost:8080/actuator/health" -Method Get
    Write-Host "✓ Application is running - Status: $($healthResponse.status)" -ForegroundColor Green
} catch {
    Write-Host "✗ Application is not running or not accessible" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please start the application first with: ./mvnw.cmd spring-boot:run" -ForegroundColor Yellow
    exit 1
}

# Step 2: Check recent logs
Write-Host ""
Write-Host "Step 2: Checking recent logs..." -ForegroundColor Yellow
if (Test-Path "logs/fitflip-backend.log") {
    Write-Host "✓ Log file exists" -ForegroundColor Green
    Write-Host "Last 10 lines of logs:" -ForegroundColor Cyan
    Get-Content "logs/fitflip-backend.log" -Tail 10
} else {
    Write-Host "✗ Log file not found at logs/fitflip-backend.log" -ForegroundColor Red
}

# Step 3: Check storage directory
Write-Host ""
Write-Host "Step 3: Checking storage directory..." -ForegroundColor Yellow
$storagePath = "C:\Users\user\FitFlip\backend\storage"
if (Test-Path $storagePath) {
    Write-Host "✓ Storage path exists: $storagePath" -ForegroundColor Green
    $usersPath = Join-Path $storagePath "users"
    if (Test-Path $usersPath) {
        Write-Host "✓ Users subdirectory exists: $usersPath" -ForegroundColor Green
    } else {
        Write-Host "⚠ Users subdirectory does not exist: $usersPath" -ForegroundColor Yellow
        Write-Host "Creating users directory..." -ForegroundColor Cyan
        try {
            New-Item -ItemType Directory -Path $usersPath -Force
            Write-Host "✓ Created users directory" -ForegroundColor Green
        } catch {
            Write-Host "✗ Failed to create users directory: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
} else {
    Write-Host "✗ Storage path does not exist: $storagePath" -ForegroundColor Red
    Write-Host "Creating storage directory..." -ForegroundColor Cyan
    try {
        New-Item -ItemType Directory -Path $storagePath -Force
        New-Item -ItemType Directory -Path (Join-Path $storagePath "users") -Force
        Write-Host "✓ Created storage directory structure" -ForegroundColor Green
    } catch {
        Write-Host "✗ Failed to create storage directory: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Step 4: Check disk space
Write-Host ""
Write-Host "Step 4: Checking disk space..." -ForegroundColor Yellow
$diskInfo = Get-WmiObject -Class Win32_LogicalDisk | Where-Object {$_.DriveType -eq 3} | Select-Object DeviceID, @{Name="Size(GB)";Expression={[math]::Round($_.Size/1GB,2)}}, @{Name="FreeSpace(GB)";Expression={[math]::Round($_.FreeSpace/1GB,2)}}
foreach ($disk in $diskInfo) {
    $freePercent = [math]::Round(($disk.'FreeSpace(GB)' / $disk.'Size(GB)') * 100, 2)
    if ($freePercent -lt 10) {
        Write-Host "⚠ Low disk space on $($disk.DeviceID): $($disk.'FreeSpace(GB)')GB free ($freePercent percent)" -ForegroundColor Yellow
    } else {
        Write-Host "✓ Disk space OK on $($disk.DeviceID): $($disk.'FreeSpace(GB)')GB free ($freePercent percent)" -ForegroundColor Green
    }
}

# Step 5: Create test image and test upload
Write-Host ""
Write-Host "Step 5: Testing photo upload..." -ForegroundColor Yellow

# Create a test image file
$testImagePath = "test-image.png"
$base64Image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
$bytes = [System.Convert]::FromBase64String($base64Image)
[System.IO.File]::WriteAllBytes($testImagePath, $bytes)
Write-Host "✓ Created test image: $testImagePath" -ForegroundColor Green

# Test photo upload
Write-Host "Testing photo upload..." -ForegroundColor Cyan
try {
    $form = @{
        file = Get-Item $testImagePath
    }
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/idm-vton/user/1/photo" -Method Post -Form $form
    Write-Host "✓ Photo upload successful!" -ForegroundColor Green
    Write-Host "Response: $($response | ConvertTo-Json)" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Photo upload failed" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    
    # Try to get response body
    try {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response Body: $responseBody" -ForegroundColor Red
    } catch {
        Write-Host "Could not read response body" -ForegroundColor Yellow
    }
}

# Clean up test file
if (Test-Path $testImagePath) {
    Remove-Item $testImagePath
    Write-Host "✓ Cleaned up test image" -ForegroundColor Green
}

# Step 6: Check for recent errors in logs
Write-Host ""
Write-Host "Step 6: Checking for recent errors..." -ForegroundColor Yellow
if (Test-Path "logs/fitflip-backend.log") {
    $errorLogs = Get-Content "logs/fitflip-backend.log" | Select-String -Pattern "ERROR" -CaseSensitive:$false | Select-Object -Last 5
    if ($errorLogs) {
        Write-Host "Recent error logs:" -ForegroundColor Red
        $errorLogs | ForEach-Object { Write-Host "  $_" -ForegroundColor Red }
    } else {
        Write-Host "✓ No recent errors found in logs" -ForegroundColor Green
    }
    
    $photoUploadLogs = Get-Content "logs/fitflip-backend.log" | Select-String -Pattern "photo upload" -CaseSensitive:$false | Select-Object -Last 5
    if ($photoUploadLogs) {
        Write-Host "Recent photo upload logs:" -ForegroundColor Cyan
        $photoUploadLogs | ForEach-Object { Write-Host "  $_" -ForegroundColor Cyan }
    }
}

Write-Host ""
Write-Host "=== Debugging Complete ===" -ForegroundColor Green
Write-Host "If you're still experiencing issues, check the logs/fitflip-backend.log file for detailed error information." -ForegroundColor Yellow


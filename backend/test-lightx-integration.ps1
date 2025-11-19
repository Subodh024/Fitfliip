# Test script for LightX integration
# This script tests the gallery try-on endpoint

$baseUrl = "http://localhost:8080"
$userId = 1
$testImagePath = "C:\Users\user\FitFlip\test-image.jpg"

Write-Host "=== LightX Integration Test ===" -ForegroundColor Green
Write-Host "Testing gallery try-on endpoint..." -ForegroundColor Yellow

# Check if test image exists
if (-not (Test-Path $testImagePath)) {
    Write-Host "Test image not found at: $testImagePath" -ForegroundColor Red
    Write-Host "Please ensure you have a test image file at this location" -ForegroundColor Yellow
    exit 1
}

Write-Host "Test image found: $testImagePath" -ForegroundColor Green

# Test the gallery try-on endpoint
try {
    Write-Host "Sending request to: $baseUrl/api/vton/try-on/gallery" -ForegroundColor Cyan
    
    $response = Invoke-RestMethod -Uri "$baseUrl/api/vton/try-on/gallery" -Method Post -Form @{
        userId = $userId
        clothingImage = Get-Item $testImagePath
    } -ContentType "multipart/form-data"
    
    Write-Host "=== SUCCESS ===" -ForegroundColor Green
    Write-Host "Response received:" -ForegroundColor Yellow
    $response | ConvertTo-Json -Depth 3
    
    if ($response.status -eq "success" -and $response.image) {
        Write-Host "LightX integration working correctly!" -ForegroundColor Green
        Write-Host "Base64 image length: $($response.image.Length) characters" -ForegroundColor Cyan
    } else {
        Write-Host "Unexpected response format" -ForegroundColor Red
    }
    
} catch {
    Write-Host "=== ERROR ===" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode
        Write-Host "Status Code: $statusCode" -ForegroundColor Red
        
        try {
            $errorStream = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($errorStream)
            $errorBody = $reader.ReadToEnd()
            Write-Host "Error Response Body: $errorBody" -ForegroundColor Red
        } catch {
            Write-Host "Could not read error response body" -ForegroundColor Red
        }
    }
}

Write-Host "=== Test Complete ===" -ForegroundColor Green

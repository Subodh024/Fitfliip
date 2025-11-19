# Test script for the gallery try-on endpoint
# This script tests the POST /api/vton/try-on/gallery endpoint

param(
    [string]$BaseUrl = "http://localhost:8080",
    [long]$UserId = 1,
    [string]$TestImagePath = "test-image.jpg"
)

Write-Host "Testing Gallery Try-On Endpoint" -ForegroundColor Green
Write-Host "Base URL: $BaseUrl" -ForegroundColor Yellow
Write-Host "User ID: $UserId" -ForegroundColor Yellow
Write-Host "Test Image: $TestImagePath" -ForegroundColor Yellow
Write-Host ""

# Check if test image exists
if (-not (Test-Path $TestImagePath)) {
    Write-Host "Error: Test image not found at $TestImagePath" -ForegroundColor Red
    Write-Host "Please provide a valid image file path" -ForegroundColor Red
    exit 1
}

# Test the endpoint
try {
    Write-Host "Sending request to POST /api/vton/try-on/gallery..." -ForegroundColor Cyan
    
    $response = Invoke-RestMethod -Uri "$BaseUrl/api/vton/try-on/gallery?userId=$UserId" `
        -Method Post `
        -InFile $TestImagePath `
        -ContentType "multipart/form-data" `
        -ErrorAction Stop
    
    Write-Host "Success! Response received:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
    
} catch {
    Write-Host "Error occurred:" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    Write-Host "Error Message: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response Body: $responseBody" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Test completed." -ForegroundColor Green

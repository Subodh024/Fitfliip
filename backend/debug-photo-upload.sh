#!/bin/bash

# FitFlip Photo Upload Debugging Script
# Run this script to systematically debug the photo upload 500 error

echo "=== FitFlip Photo Upload Debugging Script ==="
echo ""

# Step 1: Check if application is running
echo "Step 1: Checking application status..."
if curl -s http://localhost:8080/actuator/health > /dev/null 2>&1; then
    echo "✓ Application is running"
else
    echo "✗ Application is not running or not accessible"
    echo "Please start the application first with: ./mvnw spring-boot:run"
    exit 1
fi

# Step 2: Check recent logs
echo ""
echo "Step 2: Checking recent logs..."
if [ -f "logs/fitflip-backend.log" ]; then
    echo "✓ Log file exists"
    echo "Last 10 lines of logs:"
    tail -10 logs/fitflip-backend.log
else
    echo "✗ Log file not found at logs/fitflip-backend.log"
fi

# Step 3: Check storage directory
echo ""
echo "Step 3: Checking storage directory..."
STORAGE_PATH="/absolute/path/to/storage"
if [ -d "$STORAGE_PATH" ]; then
    echo "✓ Storage path exists: $STORAGE_PATH"
    USERS_PATH="$STORAGE_PATH/users"
    if [ -d "$USERS_PATH" ]; then
        echo "✓ Users subdirectory exists: $USERS_PATH"
    else
        echo "⚠ Users subdirectory does not exist: $USERS_PATH"
        echo "Creating users directory..."
        if mkdir -p "$USERS_PATH"; then
            echo "✓ Created users directory"
        else
            echo "✗ Failed to create users directory"
        fi
    fi
else
    echo "✗ Storage path does not exist: $STORAGE_PATH"
    echo "Please update the storage path in application.yml"
fi

# Step 4: Check disk space
echo ""
echo "Step 4: Checking disk space..."
df -h | while read line; do
    if [[ $line == *"/"* ]]; then
        echo "✓ $line"
    fi
done

# Step 5: Create test image and test upload
echo ""
echo "Step 5: Testing photo upload..."

# Create a test image file
TEST_IMAGE_PATH="test-image.png"
BASE64_IMAGE="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
echo "$BASE64_IMAGE" | base64 -d > "$TEST_IMAGE_PATH"
echo "✓ Created test image: $TEST_IMAGE_PATH"

# Test photo upload
echo "Testing photo upload..."
if curl -X POST \
  -F "file=@$TEST_IMAGE_PATH" \
  http://localhost:8080/api/idm-vton/user/1/photo \
  -w "\nHTTP Status: %{http_code}\n" \
  -s; then
    echo "✓ Photo upload test completed"
else
    echo "✗ Photo upload test failed"
fi

# Clean up test file
rm -f "$TEST_IMAGE_PATH"
echo "✓ Cleaned up test image"

# Step 6: Check logs for errors
echo ""
echo "Step 6: Checking logs for errors..."
if [ -f "logs/fitflip-backend.log" ]; then
    ERROR_LOGS=$(grep -i "error\|exception\|failed" logs/fitflip-backend.log | tail -10)
    if [ -n "$ERROR_LOGS" ]; then
        echo "Recent error logs:"
        echo "$ERROR_LOGS"
    else
        echo "✓ No recent errors found in logs"
    fi
    
    PHOTO_UPLOAD_LOGS=$(grep -i "photo upload" logs/fitflip-backend.log | tail -5)
    if [ -n "$PHOTO_UPLOAD_LOGS" ]; then
        echo "Recent photo upload logs:"
        echo "$PHOTO_UPLOAD_LOGS"
    fi
fi

echo ""
echo "=== Debugging Complete ==="
echo "If you're still experiencing issues, check the logs/fitflip-backend.log file for detailed error information."


#!/bin/bash

# FitFlip Build and Test Script
# This script will build the project and run basic tests

echo "=== FitFlip Build and Test Script ==="
echo ""

# Step 1: Clean and build
echo "Step 1: Cleaning and building project..."
echo "Running Maven clean..."
./mvnw clean

if [ $? -eq 0 ]; then
    echo "✓ Maven clean successful"
else
    echo "✗ Maven clean failed"
    exit 1
fi

echo "Running Maven compile..."
./mvnw compile

if [ $? -eq 0 ]; then
    echo "✓ Build successful!"
else
    echo "✗ Build failed"
    exit 1
fi

# Step 2: Check if application is running
echo ""
echo "Step 2: Checking if application is running..."
if curl -s http://localhost:8080/actuator/health > /dev/null 2>&1; then
    echo "✓ Application is already running"
else
    echo "⚠ Application is not running. You may need to start it manually."
    echo "To start the application, run: ./mvnw spring-boot:run"
fi

echo ""
echo "=== Build Complete ==="
echo "Next steps:"
echo "1. If the application is not running, start it with: ./mvnw spring-boot:run"
echo "2. Run the debugging script: ./debug-photo-upload.sh"
echo "3. Check the logs: tail -20 logs/fitflip-backend.log"


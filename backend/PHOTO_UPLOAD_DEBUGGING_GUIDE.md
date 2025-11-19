# FitFlip Photo Upload 500 Error - Complete Debugging Guide

## 🎯 Objective
Resolve the 500 Internal Server Error during photo upload in the FitFlip app, as indicated by the AxiosError (status 500) in ProfileSetup.tsx.

## 📋 Project Context
- **Backend**: Spring Boot with Kotlin, running on http://localhost:8080
- **Service**: IdmVtonService.kt handles photo uploads in the uploadUserPhoto() method
- **Log File**: logs/fitflip-backend.log
- **Storage Path**: /absolute/path/to/storage/users/ (from application.yml)
- **Database**: PostgreSQL, schema fitflip, table user_profile with columns id, photo_url, etc.
- **Frontend**: React with Axios (error in idmVtonApi.ts line 27, ProfileSetup.tsx line 78)

## 🔍 Step 1: Check Current Logs

### Commands to Run
```bash
# Check recent logs for photo upload activity
tail -50 logs/fitflip-backend.log

# Search for photo upload related logs
grep -i "photo upload\|error\|exception" logs/fitflip-backend.log | tail -20

# Look for specific error patterns
grep -i "User not found\|IO error\|Database error\|Failed to save\|Access denied" logs/fitflip-backend.log
```

### Expected Log Patterns
**Controller Layer**:
- `INFO - Photo upload request received for user: X, file size: Y bytes, filename: Z`
- `ERROR - User not found during photo upload: X`
- `ERROR - IO error during photo upload: X`
- `ERROR - Database error during photo upload: X`

**Service Layer**:
- `INFO - Starting photo upload for user: X, file size: Y bytes`
- `DEBUG - User found: {name} ({email})`
- `DEBUG - File validation passed for user: X, type: Y, size: Z bytes`
- `INFO - File saved successfully: X`
- `INFO - User profile updated successfully with photo URL: X`

## 🔧 Step 2: System Verification Commands

### Storage Directory Verification
```bash
# Check if storage path exists
ls -la /absolute/path/to/storage/

# Check if users subdirectory exists
ls -la /absolute/path/to/storage/users/

# Test write permissions
touch /absolute/path/to/storage/users/test-write.txt
rm /absolute/path/to/storage/users/test-write.txt

# Check disk space
df -h /absolute/path/to/storage/

# Check directory permissions
stat /absolute/path/to/storage/
stat /absolute/path/to/storage/users/
```

### Database Verification
```bash
# Test database connection
psql -h localhost -U postgres -d fitflip -c "SELECT 1;"

# Check if user exists
psql -h localhost -U postgres -d fitflip -c "SELECT id, name, email FROM user_profile LIMIT 5;"

# Check user_profile table structure
psql -h localhost -U postgres -d fitflip -c "\d user_profile"

# Verify photo_url column
psql -h localhost -U postgres -d fitflip -c "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'user_profile' AND column_name = 'photo_url';"

# Test manual update (replace 1 with actual user ID)
psql -h localhost -U postgres -d fitflip -c "UPDATE user_profile SET photo_url = 'test-url' WHERE id = 1;"
psql -h localhost -U postgres -d fitflip -c "SELECT photo_url FROM user_profile WHERE id = 1;"
psql -h localhost -U postgres -d fitflip -c "UPDATE user_profile SET photo_url = NULL WHERE id = 1;"
```

### Configuration Verification
```bash
# Check application.yml configuration
grep -A 2 -B 2 "storage:" backend/src/main/resources/application.yml

# Check environment variables
env | grep STORAGE

# Check if application is reading correct config
grep -i "storagePath\|storageBaseUrl" logs/fitflip-backend.log
```

### System Resource Checks
```bash
# Check disk space
df -h

# Check inodes
df -i

# Check memory usage
free -h

# Check file system errors
dmesg | grep -i error

# Check application health
curl http://localhost:8080/actuator/health
```

## 🌐 Step 3: Reproduce the Issue

### Using curl
```bash
# Create a test image file
echo "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" | base64 -d > test-image.png

# Test photo upload
curl -X POST \
  http://localhost:8080/api/idm-vton/user/1/photo \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test-image.png" \
  -v

# Clean up
rm test-image.png
```

### Using Postman
1. **Method**: POST
2. **URL**: `http://localhost:8080/api/idm-vton/user/1/photo`
3. **Body**: form-data
4. **Key**: `file` (type: File)
5. **Value**: Select any image file
6. **Headers**: Let Postman set Content-Type automatically

### Expected Responses
- **Success**: `{"userId": 1, "photoUrl": "http://localhost:8080/static/users/user-1-photo-1234567890.png"}`
- **400 Bad Request**: `{"error": "File is empty"}` or `{"error": "Invalid user ID"}`
- **404 Not Found**: `{"error": "User not found"}`
- **500 Internal Server Error**: `{"error": "Failed to save photo file"}` or similar

## 🎯 Step 4: Root Cause Analysis

### Top 5 Most Likely Causes

#### 1. Storage Directory Issues (Most Common)
**Symptoms**: Logs show "Access denied when creating storage directory" or "Failed to create storage directory"

**Confirmation Steps**:
```bash
# Check if storage path exists
ls -la /absolute/path/to/storage/

# Check write permissions
touch /absolute/path/to/storage/test.txt

# Check if parent directory exists
ls -la /absolute/path/to/
```

**Ruling Out**: If directory exists and is writable, this is not the cause.

#### 2. Configuration Issues
**Symptoms**: Logs show "Failed to create storage directory" with invalid path

**Confirmation Steps**:
```bash
# Check application.yml
grep -A 2 -B 2 "storage:" backend/src/main/resources/application.yml

# Check environment variables
env | grep STORAGE

# Look for config loading logs
grep -i "storagePath\|storageBaseUrl" logs/fitflip-backend.log
```

**Ruling Out**: If logs show correct paths and environment variables are set, this is not the cause.

#### 3. Database Connection Issues
**Symptoms**: Logs show "Failed to update user profile" or "DataAccessException"

**Confirmation Steps**:
```bash
# Test database connection
psql -h localhost -U postgres -d fitflip -c "SELECT 1;"

# Check if user exists
psql -h localhost -U postgres -d fitflip -c "SELECT id FROM user_profile LIMIT 1;"

# Test manual update
psql -h localhost -U postgres -d fitflip -c "UPDATE user_profile SET photo_url = 'test' WHERE id = 1;"
```

**Ruling Out**: If database connection works and manual updates succeed, this is not the cause.

#### 4. File System Issues
**Symptoms**: Logs show "IO error when saving file" or "File system error"

**Confirmation Steps**:
```bash
# Check disk space
df -h

# Check inodes
df -i

# Test file creation
touch /absolute/path/to/storage/users/test.txt && rm /absolute/path/to/storage/users/test.txt

# Check file system errors
dmesg | grep -i error
```

**Ruling Out**: If disk has space and file creation works, this is not the cause.

#### 5. Entity State Issues
**Symptoms**: Logs show "Failed to update user profile" with JPA-related exceptions

**Confirmation Steps**:
```bash
# Check if user entity is properly loaded
grep -i "User found:" logs/fitflip-backend.log

# Check for JPA exceptions
grep -i "ObjectOptimisticLockingFailureException\|EntityNotFoundException" logs/fitflip-backend.log
```

**Ruling Out**: If user is found and no JPA exceptions, this is not the cause.

## 🔄 Step 5: Systematic Debugging Process

### Phase 1: Quick Checks (5 minutes)
```bash
# Check if application is running
curl http://localhost:8080/actuator/health

# Check recent logs
tail -20 logs/fitflip-backend.log

# Check disk space
df -h

# Check if storage directory exists
ls -la /absolute/path/to/storage/
```

### Phase 2: Configuration Verification (10 minutes)
```bash
# Verify application.yml configuration
grep -A 2 -B 2 "storage:" backend/src/main/resources/application.yml

# Check environment variables
env | grep STORAGE

# Look for configuration loading logs
grep -i "storagePath\|storageBaseUrl" logs/fitflip-backend.log

# Test manual curl request
curl -X POST http://localhost:8080/api/idm-vton/user/1/photo -F "file=@test-image.png" -v
```

### Phase 3: Deep Dive (15 minutes)
```bash
# Add enhanced logging (use the updated IdmVtonService_Enhanced.kt)

# Reproduce error with detailed logging
tail -f logs/fitflip-backend.log &
curl -X POST http://localhost:8080/api/idm-vton/user/1/photo -F "file=@test-image.png"

# Check database connectivity and schema
psql -h localhost -U postgres -d fitflip -c "SELECT 1;"
psql -h localhost -U postgres -d fitflip -c "\d user_profile"

# Verify file system permissions
touch /absolute/path/to/storage/users/test.txt && rm /absolute/path/to/storage/users/test.txt
```

### Phase 4: Root Cause Analysis (10 minutes)
```bash
# Match error logs to specific failure points
grep -i "error\|exception\|failed" logs/fitflip-backend.log | tail -20

# Cross-reference with system checks
ls -la /absolute/path/to/storage/ 2>&1
psql -h localhost -U postgres -d fitflip -c "SELECT 1;" 2>&1
df -h 2>&1

# Identify the exact layer where failure occurs
grep -i "Starting photo upload\|User found\|File validation passed\|Created storage directory\|File saved successfully\|User profile updated successfully" logs/fitflip-backend.log

# Confirm root cause with targeted tests
# (Based on findings from above steps)
```

## 🚨 Emergency Debugging Commands

**If you need immediate answers**:
```bash
# Get the last 50 lines of logs
tail -50 logs/fitflip-backend.log

# Search for any error in the last hour
grep -i "error\|exception\|failed" logs/fitflip-backend.log | tail -20

# Check if storage directory is accessible
ls -la /absolute/path/to/storage/ 2>&1

# Test database connection
psql -h localhost -U postgres -d fitflip -c "SELECT 1;" 2>&1

# Check disk space
df -h 2>&1

# Check application status
curl http://localhost:8080/actuator/health 2>&1
```

## 📝 Next Steps

1. **Replace the current IdmVtonService.kt** with the enhanced version (`IdmVtonService_Enhanced.kt`)
2. **Restart the application** to load the new logging
3. **Run the verification commands** to check system state
4. **Reproduce the issue** using curl or Postman
5. **Analyze the enhanced logs** to identify the exact failure point
6. **Apply the appropriate fix** based on the root cause identified

## 🔧 Enhanced Logging Features

The updated service includes:
- **Constructor logging** showing storage configuration
- **Detailed debug logs** at each step of the upload process
- **Enhanced error logging** with context information
- **File operation logging** with full paths
- **Database operation logging** with user context
- **Cleanup operation logging** for failed uploads

This systematic approach should help you identify the exact cause of the 500 error in your photo upload flow.


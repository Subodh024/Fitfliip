# FitFlip Photo Upload Debugging - Command Checklist

## 🚀 Quick Start Commands

### 1. Check Application Status
```bash
# Check if application is running
curl http://localhost:8080/actuator/health

# Check recent logs
tail -20 logs/fitflip-backend.log

# Check if application is responding
curl -I http://localhost:8080/api/idm-vton/user/1/photo
```

### 2. Check System Resources
```bash
# Check disk space
df -h

# Check inodes
df -i

# Check memory usage
free -h

# Check file system errors
dmesg | grep -i error
```

### 3. Check Storage Configuration
```bash
# Check application.yml
grep -A 2 -B 2 "storage:" backend/src/main/resources/application.yml

# Check environment variables
env | grep STORAGE

# Check if storage path exists
ls -la /absolute/path/to/storage/

# Test write permissions
touch /absolute/path/to/storage/test.txt && rm /absolute/path/to/storage/test.txt
```

## 🔍 Log Analysis Commands

### Search for Photo Upload Logs
```bash
# Search for photo upload related logs
grep -i "photo upload\|error\|exception" logs/fitflip-backend.log | tail -20

# Look for specific error patterns
grep -i "User not found\|IO error\|Database error\|Failed to save\|Access denied" logs/fitflip-backend.log

# Search for service layer logs
grep -i "Starting photo upload\|User found\|File validation passed\|Created storage directory\|File saved successfully\|User profile updated successfully" logs/fitflip-backend.log

# Search for controller layer logs
grep -i "Photo upload request received\|Photo upload successful\|Photo upload.*error" logs/fitflip-backend.log
```

### Real-time Log Monitoring
```bash
# Monitor logs in real-time
tail -f logs/fitflip-backend.log

# Monitor logs with grep filter
tail -f logs/fitflip-backend.log | grep -i "photo upload\|error\|exception"
```

## 🗄️ Database Verification Commands

### Basic Database Checks
```bash
# Test database connection
psql -h localhost -U postgres -d fitflip -c "SELECT 1;"

# Check if user exists
psql -h localhost -U postgres -d fitflip -c "SELECT id, name, email FROM user_profile LIMIT 5;"

# Check user_profile table structure
psql -h localhost -U postgres -d fitflip -c "\d user_profile"
```

### Schema Verification
```bash
# Verify photo_url column exists and is nullable
psql -h localhost -U postgres -d fitflip -c "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'user_profile' AND column_name = 'photo_url';"

# Check all columns in user_profile table
psql -h localhost -U postgres -d fitflip -c "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'user_profile' ORDER BY ordinal_position;"
```

### Database Operations Test
```bash
# Test manual update (replace 1 with actual user ID)
psql -h localhost -U postgres -d fitflip -c "UPDATE user_profile SET photo_url = 'test-url' WHERE id = 1;"

# Verify update
psql -h localhost -U postgres -d fitflip -c "SELECT photo_url FROM user_profile WHERE id = 1;"

# Clean up test
psql -h localhost -U postgres -d fitflip -c "UPDATE user_profile SET photo_url = NULL WHERE id = 1;"
```

## 📁 File System Verification Commands

### Storage Directory Checks
```bash
# Check if storage path exists
ls -la /absolute/path/to/storage/

# Check if users subdirectory exists
ls -la /absolute/path/to/storage/users/

# Check directory permissions
stat /absolute/path/to/storage/
stat /absolute/path/to/storage/users/

# Check ownership
ls -la /absolute/path/to/storage/ | head -5
```

### Write Permission Tests
```bash
# Test write permissions
touch /absolute/path/to/storage/users/test-write.txt

# Check if file was created
ls -la /absolute/path/to/storage/users/test-write.txt

# Clean up test file
rm /absolute/path/to/storage/users/test-write.txt

# Test directory creation
mkdir -p /absolute/path/to/storage/users/test-dir
rmdir /absolute/path/to/storage/users/test-dir
```

## 🌐 API Testing Commands

### Create Test Image
```bash
# Create a test image file
echo "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" | base64 -d > test-image.png

# Verify image file
file test-image.png
ls -la test-image.png
```

### Test Photo Upload
```bash
# Test photo upload with curl
curl -X POST \
  http://localhost:8080/api/idm-vton/user/1/photo \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test-image.png" \
  -v

# Test with different user ID
curl -X POST \
  http://localhost:8080/api/idm-vton/user/2/photo \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test-image.png" \
  -v

# Clean up test file
rm test-image.png
```

### Test with Different File Types
```bash
# Create a text file (should fail)
echo "This is not an image" > test.txt

# Test with text file (should return 400)
curl -X POST \
  http://localhost:8080/api/idm-vton/user/1/photo \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test.txt" \
  -v

# Clean up
rm test.txt
```

## 🔧 Configuration Verification Commands

### Application Configuration
```bash
# Check application.yml
cat backend/src/main/resources/application.yml | grep -A 5 -B 5 "storage:"

# Check for environment variable overrides
env | grep -i storage

# Check if application is reading correct config
grep -i "storagePath\|storageBaseUrl" logs/fitflip-backend.log
```

### Spring Boot Configuration
```bash
# Check if application is using correct profile
grep -i "spring.profiles.active" backend/src/main/resources/application.yml

# Check if application is using correct database
grep -i "datasource" backend/src/main/resources/application.yml
```

## 🚨 Emergency Debugging Commands

### Immediate Status Check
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

### Process and Port Checks
```bash
# Check if application is running
ps aux | grep java

# Check if port 8080 is in use
netstat -tlnp | grep 8080

# Check if PostgreSQL is running
ps aux | grep postgres

# Check if port 5432 is in use
netstat -tlnp | grep 5432
```

## 📊 Performance and Resource Monitoring

### System Resource Monitoring
```bash
# Monitor disk usage
watch -n 1 'df -h'

# Monitor memory usage
watch -n 1 'free -h'

# Monitor CPU usage
top -p $(pgrep java)

# Monitor file system
iostat -x 1
```

### Application Monitoring
```bash
# Monitor application logs
tail -f logs/fitflip-backend.log | grep -i "photo upload\|error\|exception"

# Monitor database connections
psql -h localhost -U postgres -d fitflip -c "SELECT count(*) FROM pg_stat_activity WHERE datname = 'fitflip';"

# Monitor database locks
psql -h localhost -U postgres -d fitflip -c "SELECT * FROM pg_locks WHERE NOT granted;"
```

## 🔄 Systematic Testing Sequence

### Phase 1: Quick Health Check
```bash
curl http://localhost:8080/actuator/health
tail -20 logs/fitflip-backend.log
df -h
ls -la /absolute/path/to/storage/
```

### Phase 2: Configuration Check
```bash
grep -A 2 -B 2 "storage:" backend/src/main/resources/application.yml
env | grep STORAGE
psql -h localhost -U postgres -d fitflip -c "SELECT 1;"
```

### Phase 3: Reproduce Issue
```bash
echo "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" | base64 -d > test-image.png
curl -X POST http://localhost:8080/api/idm-vton/user/1/photo -F "file=@test-image.png" -v
rm test-image.png
```

### Phase 4: Analyze Results
```bash
grep -i "error\|exception\|failed" logs/fitflip-backend.log | tail -20
grep -i "Starting photo upload\|User found\|File validation passed\|Created storage directory\|File saved successfully\|User profile updated successfully" logs/fitflip-backend.log
```

This comprehensive command checklist should help you systematically debug the photo upload 500 error in your FitFlip application.


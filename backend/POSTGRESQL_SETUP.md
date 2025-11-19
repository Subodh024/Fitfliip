# PostgreSQL Setup Guide for FitFlip Backend

## Prerequisites

### 1. Install PostgreSQL

**Windows:**
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember the password you set for the `postgres` user

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 2. Create Database and User

Connect to PostgreSQL as superuser:

```bash
# Windows (if PostgreSQL is in PATH)
psql -U postgres

# Or use pgAdmin GUI
```

Run these SQL commands:

```sql
-- Create database
CREATE DATABASE fitflip;

-- Create user (optional, can use postgres user)
CREATE USER fitflip_user WITH PASSWORD 'fitflip123';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE fitflip TO fitflip_user;

-- Connect to the fitflip database
\c fitflip;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO fitflip_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO fitflip_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO fitflip_user;
```

### 3. Update Application Configuration

The `application.yml` is already configured with:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/fitflip
    username: postgres
    password: postgres
    driver-class-name: org.postgresql.Driver
  
  jpa:
    hibernate:
      ddl-auto: update  # Auto-create tables
    show-sql: true
```

**If you created a custom user, update the credentials:**
```yaml
spring:
  datasource:
    username: fitflip_user
    password: fitflip123
```

### 4. Restart Backend

```bash
cd backend
mvn spring-boot:run
```

The backend will automatically:
- Connect to PostgreSQL
- Create the `user_profile` table
- Seed test users (via UserSeeder)

### 5. Verify Setup

Check if tables were created:

```sql
-- Connect to fitflip database
\c fitflip;

-- List tables
\dt

-- Check user_profile table structure
\d user_profile;

-- Check if users were seeded
SELECT * FROM user_profile;
```

## Testing Photo Upload

### 1. Test with curl (PowerShell)

```powershell
# Create test image
$bytes = [byte[]](0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12, 0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20, 0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29, 0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32, 0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x11, 0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01, 0xFF, 0xC4, 0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x08, 0xFF, 0xC4, 0x00, 0x14, 0x10, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xFF, 0xDA, 0x00, 0x0C, 0x03, 0x01, 0x00, 0x02, 0x11, 0x03, 0x11, 0x00, 0x3F, 0x00, 0x00, 0xFF, 0xD9)
[System.IO.File]::WriteAllBytes("test-image.jpg", $bytes)

# Test photo upload
$form = @{ file = Get-Item "test-image.jpg" }
$response = Invoke-WebRequest -Uri "http://localhost:8080/api/idm-vton/user/1/photo" -Method POST -Form $form
$response.Content
```

### 2. Test with Frontend

The React frontend should now work properly:
1. Navigate to the app
2. Upload a photo via profile setup
3. Photo should be saved successfully

## Troubleshooting

### Common Issues

1. **Connection Refused:**
   - Ensure PostgreSQL is running
   - Check if port 5432 is accessible
   - Verify database name and credentials

2. **Table Not Found:**
   - Check if `ddl-auto: update` is set
   - Restart backend to trigger table creation
   - Check PostgreSQL logs

3. **Permission Denied:**
   - Ensure user has proper privileges
   - Check database ownership

### Debug Commands

```bash
# Check PostgreSQL status
sudo systemctl status postgresql  # Linux
brew services list | grep postgres  # macOS

# Check if database exists
psql -U postgres -l

# Check table structure
psql -U postgres -d fitflip -c "\d user_profile"

# Check backend logs
tail -f logs/fitflip-backend.log
```

## Expected Results

After successful setup:

1. **Backend starts without errors**
2. **Tables are created automatically**
3. **Test users are seeded**
4. **Photo upload works without 500 errors**
5. **Files are saved to `./storage/users/` directory**

The photo upload endpoint should return:
```json
{
  "userId": 1,
  "photoUrl": "http://localhost:8080/storage/users/user-1-photo-1695321234567.jpg"
}
```

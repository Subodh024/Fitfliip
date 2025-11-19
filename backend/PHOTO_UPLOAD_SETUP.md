# Photo Upload Setup Guide

## Prerequisites

### 1. PostgreSQL Database Setup

1. **Install PostgreSQL** (if not already installed):
   - Download from: https://www.postgresql.org/download/
   - Default port: 5432

2. **Create Database and User**:
   ```sql
   -- Connect to PostgreSQL as superuser
   psql -U postgres

   -- Create database
   CREATE DATABASE fitflip;

   -- Create user
   CREATE USER fitflip WITH PASSWORD 'fitflip123';

   -- Grant privileges
   GRANT ALL PRIVILEGES ON DATABASE fitflip TO fitflip;
   ```

3. **Environment Variables** (optional):
   ```bash
   export DB_USERNAME=fitflip
   export DB_PASSWORD=fitflip123
   ```

### 2. Storage Directory Setup

The backend will automatically create the storage directory, but you can create it manually:

```bash
# From the backend directory
mkdir -p storage/users
mkdir -p storage/tryon
```

### 3. Backend Configuration

The application.yml is already configured with:
- PostgreSQL connection
- Storage paths: `./storage` (local) and `http://localhost:8080/storage` (URL)
- Debug logging enabled for troubleshooting

## API Endpoints

### Photo Upload Endpoint

**POST** `/api/idm-vton/user/{userId}/photo`

**Request:**
- Content-Type: `multipart/form-data`
- Parameter: `file` (image file)
- Max file size: 10MB
- Supported formats: All image types

**Response (Success - 200):**
```json
{
  "userId": 1,
  "photoUrl": "http://localhost:8080/storage/users/user-1-photo-1695321234567.jpg"
}
```

**Response (Error - 400):**
```json
{
  "error": "File is empty"
}
```

**Response (Error - 404):**
```json
{
  "error": "User not found with ID: 999"
}
```

## Testing the Photo Upload

### 1. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

### 2. Test with curl

```bash
# Test photo upload for user ID 1
curl -X POST \
  http://localhost:8080/api/idm-vton/user/1/photo \
  -F "file=@/path/to/your/image.jpg"
```

### 3. Test with Frontend

The React frontend should now work with the photo upload. The flow is:

1. User navigates to `/profile/setup`
2. User selects and uploads a photo
3. Photo is saved to `./storage/users/` directory
4. User profile is updated with photo URL
5. User can now use virtual try-on features

## Troubleshooting

### Common Issues

1. **"Failed to save photo" Error**:
   - Check if storage directory exists and is writable
   - Check backend logs for detailed error messages
   - Verify file permissions

2. **"User not found" Error**:
   - Ensure PostgreSQL is running
   - Check if users exist in database
   - Verify database connection in application.yml

3. **File Upload Fails**:
   - Check file size (must be < 10MB)
   - Verify file is an image
   - Check network connectivity

### Debug Logging

The backend now has debug logging enabled. Check logs for detailed information:

```bash
tail -f logs/fitflip-backend.log
```

Look for log entries like:
- `Photo upload request received for user: X`
- `Storage directory created/verified: ./storage/users`
- `File saved successfully to: ./storage/users/user-X-photo-...`
- `User profile updated with photo URL: ...`

## File Structure

After successful upload, the file structure should look like:

```
backend/
├── storage/
│   ├── users/
│   │   ├── user-1-photo-1695321234567.jpg
│   │   └── user-2-photo-1695321234568.png
│   └── tryon/
│       └── (try-on results will be saved here)
└── logs/
    └── fitflip-backend.log
```

## Integration with IDM-VTON

Once a user has uploaded a photo:

1. The photo URL is stored in the user's profile
2. When swiping right on clothing items, the system will:
   - Fetch the user's photo from the stored URL
   - Fetch the clothing item image
   - Generate a virtual try-on using IDM-VTON
   - Save the result and return the try-on URL

## Security Considerations

- File uploads are validated for type and size
- Unique filenames prevent conflicts
- Storage directory is separate from application code
- Database transactions ensure consistency

# Photo Upload Endpoint Refactor Summary

## Overview
Refactored the photo upload endpoint (`/api/idm-vton/user/{userId}/photo`) to handle errors properly and make it production-ready. The endpoint now provides specific HTTP status codes and detailed error messages instead of generic 500 errors.

## Changes Made

### 1. IdmVtonController.kt
**File**: `backend/src/main/kotlin/com/fitflip/controller/IdmVtonController.kt`

**Changes**:
- Updated return type from `ResponseEntity<Any>` to `ResponseEntity<Map<String, Any>>` for better type safety
- Enhanced error handling with specific HTTP status codes:
  - **404**: User not found
  - **400**: Validation errors (empty file, invalid file type, file too large, etc.)
  - **500**: Filesystem or database errors
- All error responses now return JSON format: `{ "error": "specific error message" }`
- Success responses return: `{ "userId": 123, "photoUrl": "http://..." }`

### 2. IdmVtonService.kt
**File**: `backend/src/main/kotlin/com/fitflip/service/IdmVtonService.kt`

**Changes**:
- **Fixed JPA Entity Update**: Replaced `user.updatePhotoUrl(photoUrl)` with direct field assignment:
  ```kotlin
  user.photoUrl = photoUrl
  user.updatedAt = java.time.LocalDateTime.now()
  userRepository.save(user)
  ```
- **Enhanced Error Handling**: Added specific exception handling for:
  - `AccessDeniedException`: Permission issues
  - `FileSystemException`: File system errors
  - `IOException`: IO operation failures
- **Improved Logging**: Added detailed logging at every step with specific error context
- **File Cleanup**: Ensures uploaded files are deleted if database update fails

### 3. UserProfile.kt
**File**: `backend/src/main/kotlin/com/fitflip/entity/UserProfile.kt`

**Changes**:
- **Converted from data class to regular class**: JPA entities should not be data classes to avoid immutability issues
- **Added default constructor**: Required for JPA entity instantiation
- **Maintained mutable fields**: `photoUrl` and `avatarUrl` remain mutable with proper getters/setters
- **Kept helper methods**: `updatePhotoUrl()` and `updateAvatarUrl()` methods preserved

### 4. Application Configuration
**File**: `backend/src/main/resources/application.yml`

**Changes**:
- Updated storage configuration:
  ```yaml
  storage:
    baseUrl: ${STORAGE_BASE_URL:http://localhost:8080/static}
    localPath: ${STORAGE_LOCAL_PATH:/absolute/path/to/storage}
  ```

**New File**: `backend/src/main/resources/application.properties.example`
- Created comprehensive example configuration file
- Includes all required properties with examples
- Emphasizes critical storage configuration

## Error Handling Improvements

### Before
- Generic 500 errors for all failures
- Vague error messages
- No specific HTTP status codes
- Potential JPA entity update failures

### After
- **404**: User not found
- **400**: Validation errors (empty file, invalid type, too large, etc.)
- **500**: System errors (filesystem, database, permissions)
- Detailed, actionable error messages
- Proper file cleanup on failures

## API Response Examples

### Success Response
```json
{
  "userId": 123,
  "photoUrl": "http://localhost:8080/static/users/user-123-photo-1703123456789.jpg"
}
```

### Error Responses
```json
// 404 - User not found
{
  "error": "User not found"
}

// 400 - Validation errors
{
  "error": "File is empty"
}
{
  "error": "File size exceeds 10MB limit"
}
{
  "error": "File must be an image"
}

// 500 - System errors
{
  "error": "Failed to save photo file"
}
{
  "error": "Insufficient permissions to save file"
}
{
  "error": "Failed to update user profile"
}
```

## Configuration Requirements

### Required Environment Variables
```bash
# Storage paths (use absolute paths)
STORAGE_LOCAL_PATH=/absolute/path/to/storage
STORAGE_BASE_URL=http://localhost:8080/static

# Database
DATABASE_URL=jdbc:postgresql://localhost:5432/fitflip
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_password

# IDM-VTON
HUGGINGFACE_API_KEY=your_api_key
```

### Storage Directory Setup
```bash
# Create storage directory
mkdir -p /absolute/path/to/storage/users

# Set proper permissions
chmod 755 /absolute/path/to/storage
chmod 755 /absolute/path/to/storage/users
```

## Testing the Endpoint

### Valid Request
```bash
curl -X POST \
  http://localhost:8080/api/idm-vton/user/1/photo \
  -H "Content-Type: multipart/form-data" \
  -F "file=@test-image.jpg"
```

### Expected Success Response
```json
{
  "userId": 1,
  "photoUrl": "http://localhost:8080/static/users/user-1-photo-1703123456789.jpg"
}
```

## Production Readiness Features

1. **Comprehensive Error Handling**: All possible failure scenarios are handled with appropriate HTTP status codes
2. **Detailed Logging**: Every operation is logged with context for debugging
3. **File Cleanup**: Failed uploads don't leave orphaned files
4. **Input Validation**: File type, size, and format validation
5. **Security**: Proper file extension validation and size limits
6. **Type Safety**: Strong typing for all responses
7. **JPA Compliance**: Proper entity handling for database operations

## Migration Notes

- **Breaking Change**: The `UserProfile` entity is no longer a data class
- **Configuration**: Update storage paths to absolute paths
- **Testing**: All existing tests should be updated to handle new error responses
- **Frontend**: Update frontend error handling to use new error response format

## Next Steps

1. Update frontend to handle new error response format
2. Add unit tests for all error scenarios
3. Configure proper storage paths in production
4. Set up file serving endpoint for uploaded images
5. Add image compression/resizing for large uploads
6. Implement file cleanup job for orphaned files


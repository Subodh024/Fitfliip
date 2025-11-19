# Gallery Try-On Endpoint Fix Summary

## Problem
The `POST /api/vton/try-on/gallery?userId={id}` endpoint was returning `500 Internal Server Error` because:
1. `VtonService.generateTryOnFromGallery` was not properly fetching the user's stored photo
2. The Segmind API request format was incorrect
3. Error handling was not using proper HTTP status codes
4. The response format didn't match the expected JSON structure

## Changes Made

### 1. Updated VtonService.kt

#### Added Required Imports
- `org.springframework.http.HttpStatus`
- `org.springframework.web.server.ResponseStatusException`
- `org.springframework.web.reactive.function.client.WebClient`

#### Updated Constructor
- Added `WebClient` dependency injection

#### Updated SegmindRequest Data Class
```kotlin
data class SegmindRequest(
    val model_image: String,        // Changed from 'image'
    val cloth_image: String,        // Changed from 'garment'
    val category: String = "Upper body",
    val num_inference_steps: Int = 35,  // Changed from 20
    val guidance_scale: Int = 2,        // Changed from Double 2.5
    val seed: Int = 12467,              // Changed from nullable
    val base64: Boolean = false
)
```

#### Completely Rewrote generateTryOnFromGallery Method
- **User Validation**: Uses `ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")` instead of `IllegalArgumentException`
- **Photo Validation**: Uses `ResponseStatusException(HttpStatus.BAD_REQUEST, "User has no profile photo uploaded")` for missing photos
- **Base64 Conversion**: 
  - User photo: Uses new `urlToBase64()` helper function
  - Clothing file: Uses `Base64.getEncoder().encodeToString(clothingImage.bytes)`
- **Segmind API Call**: Uses new `callSegmindApiWithWebClient()` method with proper payload structure
- **Error Handling**: Proper HTTP status codes with `ResponseStatusException`
- **Logging**: Enhanced logging with payload size (but not raw base64 strings)

#### Added New Methods
1. **`urlToBase64(url: String): String`**
   ```kotlin
   private fun urlToBase64(url: String): String {
       val bytes = RestTemplate().getForObject(url, ByteArray::class.java)
           ?: throw RuntimeException("Failed to download image from $url")
       return Base64.getEncoder().encodeToString(bytes)
   }
   ```

2. **`callSegmindApiWithWebClient(requestPayload: SegmindRequest): SegmindResponse`**
   - Uses WebClient instead of RestTemplate
   - Proper error handling with `ResponseStatusException(HttpStatus.BAD_GATEWAY)`
   - Sends request to `https://api.segmind.com/v1/try-on-diffusion`
   - Uses `x-api-key` header with `segmindApiKey`

### 2. Updated VtonController.kt

#### Modified tryOnFromGallery Endpoint Response
- **Before**: `{"userId": 1, "tryOnUrl": "..."}`
- **After**: `{"imageUrl": "..."}`

This matches the expected response format specified in the requirements.

## API Behavior

### Success Case
- **Request**: `POST /api/vton/try-on/gallery?userId=1` with clothing image file
- **Response**: `200 OK` with `{"imageUrl": "generated_image_url"}`

### Error Cases
1. **User Not Found**: `404 NOT FOUND` with error message
2. **No Profile Photo**: `400 BAD REQUEST` with "User has no profile photo uploaded"
3. **Segmind API Failure**: `502 BAD GATEWAY` with error details
4. **Invalid Input**: `400 BAD REQUEST` with validation error

## Segmind API Request Format
The endpoint now sends the correct payload structure to Segmind:
```json
{
  "model_image": "<user_photo_base64>",
  "cloth_image": "<clothing_base64>",
  "category": "Upper body",
  "num_inference_steps": 35,
  "guidance_scale": 2,
  "seed": 12467,
  "base64": false
}
```

## Testing
- Created `test-gallery-tryon.ps1` script for testing the endpoint
- Build verification: `mvnw.cmd clean compile` completed successfully
- No linting errors detected

## Files Modified
1. `backend/src/main/kotlin/com/fitflip/service/VtonService.kt`
2. `backend/src/main/kotlin/com/fitflip/controller/VtonController.kt`
3. `backend/test-gallery-tryon.ps1` (new test script)

## Dependencies
- WebClient is already configured in `WebClientConfig.kt`
- All required Spring Boot dependencies are present
- No additional dependencies needed

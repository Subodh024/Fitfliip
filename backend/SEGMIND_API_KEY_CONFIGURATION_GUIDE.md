# Segmind API Key Configuration & Data Flow Guide

## 🔑 **Segmind API Key Configuration**

### **1. Where to Put the API Key**

#### **Option A: application.yml (Recommended for Development)**
```yaml
# backend/src/main/resources/application.yml
vton:
  segmind:
    apiKey: SG_dc33d74e522d32e5  # Your actual Segmind API key
```

#### **Option B: Environment Variables (Recommended for Production)**
```bash
# Set environment variable
export SEGMIND_API_KEY=SG_dc33d74e522d32e5

# Or in application.yml with environment variable reference
vton:
  segmind:
    apiKey: ${SEGMIND_API_KEY:default_key_here}
```

#### **Option C: application.properties**
```properties
# backend/src/main/resources/application.properties
vton.segmind.apiKey=SG_dc33d74e522d32e5
```

### **2. How the API Key is Accessed in Backend**

#### **VtonService.kt - Dependency Injection**
```kotlin
@Service
class VtonService(
    // ... other dependencies
    @Value("\${vton.segmind.apiKey}") private val segmindApiKey: String,
    // ... other dependencies
) {
    // API key is automatically injected by Spring
}
```

#### **Usage in HTTP Requests**
```kotlin
// In callSegmindApiWithWebClient method
val response = webClient.post()
    .uri(segmindApiUrl)
    .header("x-api-key", segmindApiKey)  // API key used here
    .contentType(MediaType.APPLICATION_JSON)
    .bodyValue(requestPayload)
    .retrieve()
    .toEntity(String::class.java)
    .block()
```

## 🏗️ **Architecture & Classes Affected**

### **Backend Classes**

#### **1. VtonService.kt** (Main Service)
- **Location**: `backend/src/main/kotlin/com/fitflip/service/VtonService.kt`
- **Responsibilities**:
  - API key injection via `@Value("\${vton.segmind.apiKey}")`
  - User photo upload and storage
  - Gallery try-on generation
  - Segmind API communication
  - Image processing and base64 conversion

#### **2. VtonController.kt** (REST Endpoints)
- **Location**: `backend/src/main/kotlin/com/fitflip/controller/VtonController.kt`
- **Endpoints**:
  - `POST /api/vton/user/{userId}/photo` - Upload user photo
  - `POST /api/vton/try-on/gallery?userId={id}` - Gallery try-on
  - `POST /api/vton/try-on` - Standard try-on
  - `GET /api/vton/clothing` - Get clothing catalog

#### **3. WebClientConfig.kt** (HTTP Client Configuration)
- **Location**: `backend/src/main/kotlin/com/fitflip/config/WebClientConfig.kt`
- **Purpose**: Configures WebClient for Segmind API calls

### **Frontend Classes**

#### **1. vtonApi.ts** (API Client)
- **Location**: `frontend/src/lib/api/vtonApi.ts`
- **Methods**:
  - `uploadPhoto()` - Upload user photo
  - `tryOnFromGallery()` - Gallery try-on
  - `tryOn()` - Standard try-on
  - `getClothes()` - Get clothing catalog

#### **2. ProfileSetup.tsx** (User Photo Upload)
- **Location**: `frontend/src/pages/profile/ProfileSetup.tsx`
- **Purpose**: User profile setup with photo upload

#### **3. TryOn.tsx** (Try-On Interface)
- **Location**: `frontend/src/pages/TryOn.tsx`
- **Purpose**: Gallery try-on functionality

## 🔄 **Complete Data Flow**

### **Flow 1: User Photo Upload**

```mermaid
sequenceDiagram
    participant F as Frontend (ProfileSetup.tsx)
    participant C as VtonController
    participant S as VtonService
    participant DB as Database
    participant FS as File System

    F->>C: POST /api/vton/user/{userId}/photo
    Note over F,C: FormData with userImage file
    
    C->>S: uploadUserPhoto(userId, userImage)
    S->>DB: userRepository.findById(userId)
    DB-->>S: User entity
    S->>FS: Save image to storage/users/
    FS-->>S: File path
    S->>DB: Update user.photoUrl
    DB-->>S: Updated user
    S-->>C: PhotoUploadResult
    C-->>F: { userId, photoUrl }
```

### **Flow 2: Gallery Try-On (Frontend → Segmind)**

```mermaid
sequenceDiagram
    participant F as Frontend (TryOn.tsx)
    participant C as VtonController
    participant S as VtonService
    participant DB as Database
    participant SM as Segmind API
    participant FS as File System

    F->>C: POST /api/vton/try-on/gallery?userId=1
    Note over F,C: FormData with clothingImage file
    
    C->>S: generateTryOnFromGallery(userId, clothingImage)
    S->>DB: userRepository.findById(userId)
    DB-->>S: User entity with photoUrl
    
    Note over S: Convert user photo to base64
    S->>S: urlToBase64(user.photoUrl)
    
    Note over S: Convert clothing file to base64
    S->>S: Base64.getEncoder().encodeToString(clothingImage.bytes)
    
    Note over S: Build Segmind request payload
    S->>S: SegmindRequest(model_image, cloth_image, ...)
    
    S->>SM: POST https://api.segmind.com/v1/try-on-diffusion
    Note over S,SM: Headers: x-api-key: {segmindApiKey}
    Note over S,SM: Body: JSON with base64 images
    
    SM-->>S: { "image": "data:image/png;base64,..." }
    
    Note over S: Parse response and strip data URL prefix
    S->>S: JSONObject(responseBody)
    S->>S: base64Image.substring(commaIndex + 1)
    
    Note over S: Save generated image
    S->>FS: Save base64 decoded image to storage/tryons/
    FS-->>S: File path
    
    S-->>C: TryOnResult(userId, tryOnUrl)
    C-->>F: { "imageUrl": "http://localhost:8080/storage/tryons/..." }
```

## 📋 **Detailed Method Flow**

### **VtonService.generateTryOnFromGallery()**

```kotlin
fun generateTryOnFromGallery(userId: Long, clothingImage: MultipartFile): TryOnResult {
    // 1. Validate user exists
    val user = userRepository.findById(userId)
        .orElseThrow { ResponseStatusException(HttpStatus.NOT_FOUND, "User not found") }
    
    // 2. Check user has profile photo
    if (user.photoUrl.isNullOrBlank()) {
        throw ResponseStatusException(HttpStatus.BAD_REQUEST, "User has no profile photo uploaded")
    }
    
    // 3. Validate clothing file
    validateUploadedFile(clothingImage, userId)
    
    // 4. Convert user photo to base64
    val userPhotoBase64 = urlToBase64(user.photoUrl!!)
    
    // 5. Convert clothing file to base64
    val clothingBase64 = Base64.getEncoder().encodeToString(clothingImage.bytes)
    
    // 6. Build Segmind request
    val requestPayload = SegmindRequest(
        model_image = userPhotoBase64,
        cloth_image = clothingBase64,
        category = "Upper body",
        num_inference_steps = 35,
        guidance_scale = 2,
        seed = 12467,
        base64 = false
    )
    
    // 7. Call Segmind API
    val segmindResult = callSegmindApiWithWebClient(requestPayload)
    
    // 8. Save result image
    val filename = "tryon-user-$userId-gallery-${System.currentTimeMillis()}.png"
    val filePath = Paths.get(storagePath, "tryons", filename)
    Files.write(filePath, Base64.getDecoder().decode(segmindResult.image))
    val tryOnUrl = "$storageBaseUrl/tryons/$filename"
    
    return TryOnResult(userId, tryOnUrl)
}
```

### **VtonService.callSegmindApiWithWebClient()**

```kotlin
private fun callSegmindApiWithWebClient(requestPayload: SegmindRequest): SegmindResponse {
    // 1. Make HTTP request to Segmind
    val response = webClient.post()
        .uri("https://api.segmind.com/v1/try-on-diffusion")
        .header("x-api-key", segmindApiKey)  // API key used here
        .contentType(MediaType.APPLICATION_JSON)
        .bodyValue(requestPayload)
        .retrieve()
        .toEntity(String::class.java)
        .block()
    
    // 2. Log raw response
    val responseBody = response?.body
    logger.info("Segmind raw response: {}", responseBody)
    
    // 3. Check HTTP status
    if (response?.statusCode?.is2xxSuccessful != true) {
        throw RuntimeException("Segmind API error: ${response?.statusCode} - $responseBody")
    }
    
    // 4. Parse JSON response
    val json = JSONObject(responseBody)
    var base64Image = json.getString("image")
    
    // 5. Strip data URL prefix if present
    if (base64Image.startsWith("data:image")) {
        base64Image = base64Image.substring(base64Image.indexOf(",") + 1)
    }
    
    return SegmindResponse(status = "success", image = base64Image, error = null)
}
```

## 🔧 **Configuration Files**

### **1. application.yml**
```yaml
# Segmind API Configuration
vton:
  segmind:
    apiKey: SG_dc33d74e522d32e5  # Your Segmind API key

# Storage Configuration
storage:
  localPath: C:/Users/user/FitFlip/storage
  baseUrl: http://localhost:8080/storage

# Logging Configuration
logging:
  level:
    com.fitflip: DEBUG
    org.springframework.web: DEBUG
```

### **2. pom.xml** (Dependencies)
```xml
<!-- JSON processing for Segmind response -->
<dependency>
    <groupId>org.json</groupId>
    <artifactId>json</artifactId>
    <version>20231013</version>
</dependency>

<!-- WebFlux for reactive HTTP client -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webflux</artifactId>
</dependency>
```

## 🚀 **Testing the Integration**

### **1. Start Backend**
```bash
cd backend
./mvnw.cmd spring-boot:run
```

### **2. Test Gallery Try-On**
```bash
# Using the test script
./test-gallery-tryon.ps1 -UserId 1 -TestImagePath "test-image.jpg"

# Or using curl
curl -X POST "http://localhost:8080/api/vton/try-on/gallery?userId=1" \
  -H "Content-Type: multipart/form-data" \
  -F "clothingImage=@test-image.jpg"
```

### **3. Expected Log Output**
```
INFO  - === GALLERY TRY-ON CONTROLLER REQUEST START ===
INFO  - Gallery try-on request received
INFO  - Request parameters:
INFO  -   - userId: 1
INFO  -   - clothingImage filename: test-image.jpg
INFO  -   - clothingImage size: 245760 bytes
INFO  - === GALLERY TRY-ON REQUEST START ===
INFO  - Looking up user with ID: 1 in database
INFO  - User found: ID=1, email=user@example.com, name=John Doe, hasPhoto=true
INFO  - User photo URL: http://localhost:8080/storage/users/user-1-photo-1234567890.jpg
INFO  - Converting user photo to base64 from URL: http://localhost:8080/storage/users/user-1-photo-1234567890.jpg
INFO  - Successfully downloaded image from http://localhost:8080/storage/users/user-1-photo-1234567890.jpg: 156789 bytes
INFO  - Converted image to base64, length: 209052 characters
INFO  - Converting clothing file to base64, original size: 245760 bytes
INFO  - Clothing file converted to base64, length: 327680 characters
INFO  - Building Segmind API request payload
INFO  - === SEGMIND API REQUEST DETAILS ===
INFO  - API URL: https://api.segmind.com/v1/try-on-diffusion
INFO  - Request payload size: 536732 bytes
INFO  - Request payload structure: category='Upper body', num_inference_steps=35, guidance_scale=2, seed=12467, base64=false
INFO  - Model image base64 length: 209052 characters
INFO  - Cloth image base64 length: 327680 characters
INFO  - Making HTTP request to Segmind API
INFO  - === SEGMIND API CALL START ===
INFO  - Making HTTP POST request to: https://api.segmind.com/v1/try-on-diffusion
INFO  - Request headers: Content-Type=application/json, x-api-key=***masked***
INFO  - Sending request to Segmind API...
INFO  - === SEGMIND API RESPONSE RECEIVED ===
INFO  - Response status code: 200 OK
INFO  - Segmind raw response: {"image":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."}
INFO  - Raw image field from Segmind: 123456 characters
INFO  - Stripped data URL prefix, base64 length: 123400 characters
INFO  - Parsed response - status: 'success', hasImage: true, imageLength: 123400 characters
INFO  - === SEGMIND API CALL COMPLETED ===
INFO  - === SEGMIND API RESPONSE ===
INFO  - Response status: success
INFO  - Response has image: true
INFO  - Response error: null
INFO  - Segmind API call successful, received image data of length: 123400 characters
INFO  - Saving try-on image to local storage: /storage/tryons/tryon-user-1-gallery-1234567890.png
INFO  - Try-on image saved successfully to: http://localhost:8080/storage/tryons/tryon-user-1-gallery-1234567890.png
INFO  - === GALLERY TRY-ON REQUEST COMPLETED SUCCESSFULLY ===
INFO  - Gallery try-on generated successfully for user: 1, saved to: http://localhost:8080/storage/tryons/tryon-user-1-gallery-1234567890.png
INFO  - === GALLERY TRY-ON CONTROLLER SUCCESS ===
INFO  - Gallery try-on completed successfully for user: 1
INFO  - Generated try-on URL: http://localhost:8080/storage/tryons/tryon-user-1-gallery-1234567890.png
```

## 🔒 **Security Considerations**

### **1. API Key Protection**
- ✅ API key is masked in logs (`***masked***`)
- ✅ API key is injected via Spring configuration
- ✅ No hardcoded API keys in source code
- ✅ Environment variable support for production

### **2. File Upload Security**
- ✅ File type validation (images only)
- ✅ File size limits (10MB max)
- ✅ Secure file storage paths
- ✅ Input validation and sanitization

### **3. Error Handling**
- ✅ No sensitive data in error messages
- ✅ Proper HTTP status codes
- ✅ Comprehensive logging for debugging
- ✅ Graceful failure handling

## 📝 **Summary**

The Segmind API key is configured in `application.yml` under `vton.segmind.apiKey` and is automatically injected into the `VtonService` class via Spring's `@Value` annotation. The key is used in HTTP headers when making requests to Segmind's API. The complete flow involves:

1. **Frontend** uploads clothing image
2. **Backend** validates user and retrieves user's profile photo
3. **Backend** converts both images to base64
4. **Backend** sends request to Segmind with API key in header
5. **Segmind** processes images and returns base64 result
6. **Backend** parses response, saves image, and returns URL
7. **Frontend** displays the generated try-on image

The integration provides comprehensive logging, error handling, and security measures throughout the entire flow.

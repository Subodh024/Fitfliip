package com.fitflip.service

import com.fitflip.dto.TryOnResponse
import com.fitflip.entity.UserProfile
import com.fitflip.entity.ClothingCatalog
import com.fitflip.repository.UserProfileRepository
import com.fitflip.repository.ClothingCatalogRepository
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.stereotype.Service
import org.springframework.web.client.RestTemplate
import org.springframework.web.multipart.MultipartFile
import org.springframework.web.server.ResponseStatusException
import org.springframework.web.reactive.function.client.WebClient
import org.springframework.web.reactive.function.BodyInserters
import org.springframework.core.io.FileSystemResource
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.Paths
import org.slf4j.LoggerFactory
import java.util.Base64
import java.time.LocalDateTime
import org.json.JSONObject
import java.io.File
import java.util.concurrent.TimeUnit

@Service
class VtonService(
    private val restTemplate: RestTemplate,
    private val webClient: WebClient,
    private val userRepository: UserProfileRepository,
    private val clothingRepository: ClothingCatalogRepository,
    @Value("\${vton.lightx.apiKey}") private val lightxApiKey: String,
    @Value("\${storage.localPath}") private val storagePath: String,
    @Value("\${storage.baseUrl}") private val storageBaseUrl: String
) {
    private val okHttpClient = OkHttpClient()
    private val logger = LoggerFactory.getLogger(VtonService::class.java)
    
    // LightX API endpoints
    private val lightxUploadUrl = "https://api.lightxeditor.com/external/api/v2/uploadImageUrl"
    private val lightxTryOnUrl = "https://api.lightxeditor.com/external/api/v2/aivirtualtryon"
    private val lightxStatusUrl = "https://api.lightxeditor.com/external/api/v2/order-status"

    init {
        logger.info("VtonService initialized with storagePath: {}, storageBaseUrl: {}, lightxApiKey configured: {}", 
                    storagePath, storageBaseUrl, lightxApiKey.isNotBlank())
    }

    data class PhotoUploadResult(val userId: Long, val photoUrl: String)
    data class TryOnResult(val userId: Long, val tryOnUrl: String)
    
    // LightX API DTOs
    data class LightXUploadRequest(
        val uploadType: String = "imageUrl",
        val size: Long,
        val contentType: String
    )
    
    data class LightXUploadResponse(
        val statusCode: Int,
        val message: String,
        val body: LightXUploadBody
    )
    
    data class LightXUploadBody(
        val uploadImage: String,
        val imageUrl: String,
        val size: Long
    )
    
    data class LightXTryOnRequest(
        val imageUrl: String,
        val styleImageUrl: String
    )
    
    data class LightXTryOnResponse(
        val statusCode: Int,
        val message: String,
        val body: LightXTryOnBody
    )
    
    data class LightXTryOnBody(
        val orderId: String,
        val maxRetriesAllowed: Int,
        val avgResponseTimeInSec: Int,
        val status: String
    )
    
    data class LightXStatusRequest(
        val orderId: String
    )
    
    data class LightXStatusResponse(
        val statusCode: Int,
        val message: String,
        val body: LightXStatusBody
    )
    
    data class LightXStatusBody(
        val orderId: String,
        val status: String,
        val output: String? = null
    )

    fun uploadUserPhoto(userId: Long, userImage: MultipartFile): PhotoUploadResult {
        logger.info("Starting photo upload for user: {}, userImage size: {}", userId, userImage.size)

        // Validate user
        val user = userRepository.findById(userId)
            .orElseThrow { 
                logger.error("User not found with ID: {}", userId)
                IllegalArgumentException("User not found with ID: $userId") 
            }

        // Validate file
        validateUploadedFile(userImage, userId)

        // Create storage directory
        val userStorageDir = createStorageDirectory("users")

        // Save user image
        val userFilename = "user-$userId-photo-${System.currentTimeMillis()}.${getFileExtension(userImage.originalFilename)}"
        val userFilePath = userStorageDir.resolve(userFilename)
        logger.debug("Saving user image to: {}", userFilePath)
        userImage.transferTo(userFilePath.toFile())
        val photoUrl = "$storageBaseUrl/users/$userFilename"

        // Update user profile
        try {
            user.photoUrl = photoUrl
            user.updatedAt = LocalDateTime.now()
            userRepository.save(user)
            logger.info("User profile updated with photo URL: {}", photoUrl)
        } catch (e: Exception) {
            logger.error("Failed to update user profile with photo URL: {}", photoUrl, e)
            cleanupUploadedFile(userFilePath)
            throw RuntimeException("Failed to update user profile", e)
        }

        logger.info("Photo upload completed for user: {}, photoUrl: {}", userId, photoUrl)
        return PhotoUploadResult(userId, photoUrl)
    }

    fun generateTryOn(userId: Long, clothingId: Long, userImageUrl: String): TryOnResponse {
        logger.info("Starting try-on generation for user: {}, clothing: {}", userId, clothingId)

        // Validate user and clothing
        val user = userRepository.findById(userId)
            .orElseThrow { 
                logger.error("User not found with ID: {}", userId)
                IllegalArgumentException("User not found with ID: $userId") 
            }
        val clothing = clothingRepository.findById(clothingId)
            .orElseThrow { 
                logger.error("Clothing not found with ID: {}", clothingId)
                IllegalArgumentException("Clothing not found with ID: $clothingId") 
            }

        // Use stored user photo if available, otherwise use provided URL
        val userPhotoUrl = user.photoUrl ?: userImageUrl
        if (userPhotoUrl.isBlank()) {
            throw IllegalArgumentException("No user photo available for try-on")
        }

        // Get user photo file path
        val userPhotoPath = getUserPhotoFilePath(userPhotoUrl)
        logger.info("User photo file path: {}", userPhotoPath)

        // Download clothing image and save temporarily
        val clothingImageBytes = downloadImageAsBytes(clothing.assetUrl)
        val clothingTempFile = File.createTempFile("clothing_", ".jpg")
        
        try {
            Files.write(clothingTempFile.toPath(), clothingImageBytes)
            
            // Call LightX API
            logger.info("Calling LightX API for try-on")
            val lightxResult = callLightXApi(userPhotoPath, clothingTempFile)
            
            if (lightxResult.isBlank()) {
                logger.error("LightX API failed to generate try-on")
                throw RuntimeException("Try-on generation failed")
            }

            // Save try-on image locally
            val filename = "tryon-user-$userId-clothing-$clothingId-${System.currentTimeMillis()}.png"
            val filePath = Paths.get(storagePath, "tryons", filename)
            logger.debug("Saving try-on image to: {}", filePath)
            Files.createDirectories(filePath.parent)
            
            // Download the result image from LightX
            val resultImageBytes = downloadImageAsBytes(lightxResult)
            Files.write(filePath, resultImageBytes)
            val tryOnUrl = "$storageBaseUrl/tryons/$filename"

            logger.info("Try-on generated successfully for user: {}, clothing: {}, saved to: {}", userId, clothingId, tryOnUrl)
            return TryOnResponse(
                userId = userId,
                clothingId = clothingId,
                tryOnUrl = tryOnUrl,
                message = "Try-on generated successfully"
            )
        } finally {
            // Clean up temporary clothing file
            try {
                if (clothingTempFile.exists()) clothingTempFile.delete()
                logger.debug("Cleaned up temporary clothing file")
            } catch (e: Exception) {
                logger.warn("Failed to clean up temporary clothing file: {}", e.message)
            }
        }
    }

    fun generateTryOnFromGallery(userId: Long, clothingImage: MultipartFile): TryOnResult {
        logger.info("=== GALLERY TRY-ON REQUEST START ===")
        logger.info("Starting gallery try-on generation for user: {}", userId)
        logger.info("Clothing image details - filename: {}, size: {} bytes, content type: {}", 
                   clothingImage.originalFilename, clothingImage.size, clothingImage.contentType)

        // Validate user
        logger.info("Looking up user with ID: {} in database", userId)
        val user = userRepository.findById(userId)
            .orElseThrow { 
                logger.error("USER NOT FOUND: User with ID {} does not exist in database", userId)
                ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
            }
        
        logger.info("User found: ID={}, email={}, name={}, hasPhoto={}", 
                   user.id, user.email, user.name, user.photoUrl != null)

        // Check if user has a stored photo
        if (user.photoUrl.isNullOrBlank()) {
            logger.error("USER PHOTO MISSING: User {} has no profile photo uploaded. PhotoUrl: '{}'", userId, user.photoUrl)
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "User has no profile photo uploaded")
        }
        
        logger.info("User photo URL: {}", user.photoUrl)

        // Validate clothing file
        logger.info("Validating uploaded clothing file")
        validateUploadedFile(clothingImage, userId)
        logger.info("Clothing file validation passed")

        var clothingTempFile: File? = null
        try {
            // Save clothing image temporarily
            val fileExtension = getFileExtension(clothingImage.originalFilename)
            clothingTempFile = File.createTempFile("clothing_", ".$fileExtension")
            clothingImage.transferTo(clothingTempFile)
            logger.info("Saved clothing image to temp file: {} (size: {} bytes, type: {})", 
                       clothingTempFile.absolutePath, clothingTempFile.length(), clothingImage.contentType)
            
            // Get user photo file path
            val userPhotoPath = getUserPhotoFilePath(user.photoUrl!!)
            logger.info("User photo file path: {}", userPhotoPath)
            
            logger.info("=== LIGHTX API REQUEST DETAILS ===")
            logger.info("User photo file: {}", userPhotoPath)
            logger.info("Garment image file: {}", clothingTempFile.absolutePath)
            
            // Call LightX API
            logger.info("Making HTTP request to LightX API")
            val lightxResult = callLightXApi(userPhotoPath, clothingTempFile)
            
            logger.info("=== LIGHTX API RESPONSE ===")
            logger.info("LightX result URL: {}", lightxResult)
            
            if (lightxResult.isBlank()) {
                logger.error("LIGHTX API FAILED: No result URL received")
                throw ResponseStatusException(HttpStatus.BAD_GATEWAY, "LightX response invalid")
            }
            
            logger.info("LightX API call successful, received result URL: {}", lightxResult)

            // Download the result image from LightX
            logger.info("Downloading result image from LightX: {}", lightxResult)
            val resultImageBytes = downloadImageAsBytes(lightxResult)

            // Save try-on image
            val filename = "tryon-user-$userId-gallery-${System.currentTimeMillis()}.png"
            val filePath = Paths.get(storagePath, "tryons", filename)
            logger.info("Saving try-on image to local storage: {}", filePath)
            Files.createDirectories(filePath.parent)
            Files.write(filePath, resultImageBytes)
            val tryOnUrl = "$storageBaseUrl/tryons/$filename"
            
            logger.info("Try-on image saved successfully to: {}", tryOnUrl)
            logger.info("=== GALLERY TRY-ON REQUEST COMPLETED SUCCESSFULLY ===")
            logger.info("Gallery try-on generated successfully for user: {}, saved to: {}", userId, tryOnUrl)
            return TryOnResult(userId, tryOnUrl)
            
        } catch (e: ResponseStatusException) {
            logger.error("ResponseStatusException during gallery try-on for user: {} - Status: {}, Reason: {}", 
                        userId, e.statusCode, e.reason)
            throw e // Re-throw ResponseStatusException as-is
        } catch (e: Exception) {
            logger.error("=== UNEXPECTED ERROR DURING GALLERY TRY-ON ===")
            logger.error("User ID: {}", userId)
            logger.error("Error message: {}", e.message)
            logger.error("Error type: {}", e.javaClass.simpleName)
            logger.error("Stack trace:", e)
            throw ResponseStatusException(HttpStatus.BAD_GATEWAY, "Try-on generation failed: ${e.message}")
        } finally {
            // Clean up temporary clothing file
            clothingTempFile?.let { tempFile ->
                try {
                    if (tempFile.exists()) {
                        val deleted = tempFile.delete()
                        logger.info("Cleaned up temporary clothing file: {} (deleted: {})", tempFile.absolutePath, deleted)
                    }
                } catch (e: Exception) {
                    logger.warn("Failed to delete temporary clothing file: {}", e.message)
                }
            }
        }
    }

    private fun validateUploadedFile(file: MultipartFile, userId: Long) {
        logger.debug("Validating file for user: {}, name: {}, size: {}, type: {}", 
                    userId, file.originalFilename, file.size, file.contentType)
        if (file.isEmpty) throw IllegalArgumentException("File is empty")
        if (file.size > 10 * 1024 * 1024) throw IllegalArgumentException("File size exceeds 10MB limit")
        if (file.contentType?.startsWith("image/") != true) throw IllegalArgumentException("File must be an image")
        val extension = getFileExtension(file.originalFilename)
        if (!setOf("jpg", "jpeg", "png", "webp").contains(extension.lowercase())) {
            throw IllegalArgumentException("Unsupported file type: $extension")
        }
    }

    private fun createStorageDirectory(subDir: String): Path {
        val dir = Paths.get(storagePath, subDir)
        logger.debug("Creating storage directory: {}", dir)
        Files.createDirectories(dir)
        return dir
    }

    private fun cleanupUploadedFile(filePath: Path) {
        try {
            if (Files.exists(filePath)) {
                Files.delete(filePath)
                logger.info("Cleaned up file: {}", filePath)
            }
        } catch (e: Exception) {
            logger.error("Failed to clean up file: {}", filePath, e)
        }
    }

    private fun downloadImageAsBytes(url: String): ByteArray {
        logger.debug("Downloading image from: {}", url)
        return try {
            if (url.startsWith("http")) {
                val response = restTemplate.getForObject(url, ByteArray::class.java)
                if (response == null || response.isEmpty()) {
                    throw IllegalArgumentException("Empty or invalid image data from URL: $url")
                }
                response
            } else {
                // Handle local file paths
                val filePath = if (url.startsWith(storageBaseUrl)) {
                    // URL starts with base URL, extract relative path
                    val relativePath = url.removePrefix(storageBaseUrl).trimStart('/')
                    Paths.get(storagePath, relativePath)
                } else if (Paths.get(url).isAbsolute) {
                    // Absolute path
                    Paths.get(url)
                } else {
                    // Relative path
                    Paths.get(storagePath, url)
                }
                
                if (!Files.exists(filePath)) {
                    throw IllegalArgumentException("Image file not found: $filePath (from URL: $url)")
                }
                
                val bytes = Files.readAllBytes(filePath)
                if (bytes.isEmpty()) {
                    throw IllegalArgumentException("Empty image file: $filePath")
                }
                bytes
            }
        } catch (e: IllegalArgumentException) {
            logger.error("Invalid image URL or file: {}", url, e)
            throw e // Re-throw validation errors as-is
        } catch (e: Exception) {
            logger.error("Failed to download image from: {}", url, e)
            throw RuntimeException("Failed to download image: ${e.message}")
        }
    }

    private fun getFileExtension(filename: String?): String {
        return filename?.substringAfterLast('.', "jpg")?.lowercase() ?: "jpg"
    }
    
    private fun getUserPhotoFilePath(photoUrl: String): File {
        return if (photoUrl.startsWith(storageBaseUrl)) {
            // Extract relative path from URL
            val relativePath = photoUrl.removePrefix(storageBaseUrl).trimStart('/')
            val filePath = Paths.get(storagePath, relativePath)
            if (!Files.exists(filePath)) {
                throw IllegalArgumentException("User photo file not found: $filePath")
            }
            filePath.toFile()
        } else {
            throw IllegalArgumentException("Unsupported photo URL format: $photoUrl")
        }
    }
    
    private fun callLightXApi(userPhotoFile: File, clothingFile: File): String {
        logger.info("=== LIGHTX API CALL START ===")
        
        return try {
            // Step 1: Upload user photo to LightX
            logger.info("Step 1: Uploading user photo to LightX")
            val userPhotoUrl = uploadImageToLightX(userPhotoFile)
            logger.info("User photo uploaded to LightX: {}", userPhotoUrl)
            
            // Step 2: Upload clothing image to LightX
            logger.info("Step 2: Uploading clothing image to LightX")
            val clothingImageUrl = uploadImageToLightX(clothingFile)
            logger.info("Clothing image uploaded to LightX: {}", clothingImageUrl)
            
            // Step 3: Submit try-on request
            logger.info("Step 3: Submitting try-on request to LightX")
            val orderId = submitTryOnRequest(userPhotoUrl, clothingImageUrl)
            logger.info("Try-on request submitted, orderId: {}", orderId)
            
            // Step 4: Poll for status and get result
            logger.info("Step 4: Polling for try-on result")
            val resultUrl = pollForResult(orderId)
            logger.info("Try-on completed, result URL: {}", resultUrl)
            
            resultUrl
            
        } catch (e: Exception) {
            logger.error("=== LIGHTX API CALL FAILED ===")
            logger.error("Exception type: {}", e.javaClass.simpleName)
            logger.error("Exception message: {}", e.message)
            logger.error("Full stack trace:", e)
            throw ResponseStatusException(HttpStatus.BAD_GATEWAY, "LightX API error: ${e.message}")
        }
    }
    
    private fun uploadImageToLightX(imageFile: File): String {
        logger.info("Uploading image to LightX: {}", imageFile.absolutePath)
        
        val fileSize = imageFile.length()
        val contentType = when (getFileExtension(imageFile.name).lowercase()) {
            "jpg", "jpeg" -> "image/jpeg"
            "png" -> "image/png"
            "webp" -> "image/webp"
            else -> "image/jpeg"
        }
        
        logger.info("File details - Size: {} bytes, Content-Type: {}", fileSize, contentType)
        
        // Step 1: Get upload URL using OkHttp exactly like official LightX example
        val jsonBody = JSONObject().apply {
            put("uploadType", "imageUrl")
            put("size", fileSize)
            put("contentType", contentType)
        }
        
        logger.info("Requesting upload URL from LightX with JSON: {}", jsonBody.toString())
        
        val mediaType = "application/json".toMediaTypeOrNull()
        val requestBody = jsonBody.toString().toRequestBody(mediaType)
        
        val request = Request.Builder()
            .url(lightxUploadUrl)
            .post(requestBody)
            .addHeader("Content-Type", "application/json")
            .addHeader("x-api-key", lightxApiKey)
            .build()
        
        val response = okHttpClient.newCall(request).execute()
        response.use {
            if (!it.isSuccessful) {
                val errorBody = it.body?.string() ?: "No error body"
                logger.error("LightX upload URL API request failed: {} - {}", it.code, errorBody)
                throw RuntimeException("LightX upload URL API error: ${it.code} - $errorBody")
            } else {
                val responseBody = it.body?.string() ?: ""
                logger.info("LightX upload URL response: {}", responseBody)
                
                if (responseBody.isBlank()) {
                    throw RuntimeException("LightX upload URL API returned empty response")
                }
                
                val json = JSONObject(responseBody)
                val uploadImageUrl = json.getJSONObject("body").getString("uploadImage")
                val finalImageUrl = json.getJSONObject("body").getString("imageUrl")
                
                logger.info("Received pre-signed upload URL: {}", uploadImageUrl)
                logger.info("Final image URL will be: {}", finalImageUrl)
                
                // Step 2: Upload the actual image using OkHttp PUT
                logger.info("Uploading binary file to pre-signed URL...")
                
                val bytes = Files.readAllBytes(imageFile.toPath())
                val imageMediaType = contentType.toMediaTypeOrNull()
                val imageRequestBody = bytes.toRequestBody(imageMediaType)
                
                val uploadRequest = Request.Builder()
                    .url(uploadImageUrl)
                    .put(imageRequestBody)
                    .build()
                
                val uploadResponse = okHttpClient.newCall(uploadRequest).execute()
                uploadResponse.use { uploadResp ->
                    if (!uploadResp.isSuccessful) {
                        val errorBody = uploadResp.body?.string() ?: "No error body"
                        logger.error("LightX image upload failed: {} - {}", uploadResp.code, errorBody)
                        throw RuntimeException("LightX image upload error: ${uploadResp.code} - $errorBody")
                    } else {
                        logger.info("Image uploaded successfully to LightX: {}", finalImageUrl)
                        return finalImageUrl
                    }
                }
            }
        }
    }
    
    private fun submitTryOnRequest(userPhotoUrl: String, clothingImageUrl: String): String {
        logger.info("Submitting try-on request to LightX")
        logger.info("User photo URL: {}", userPhotoUrl)
        logger.info("Clothing image URL: {}", clothingImageUrl)
        
        val tryOnRequest = JSONObject().apply {
            put("imageUrl", userPhotoUrl)
            put("styleImageUrl", clothingImageUrl)
        }
        
        logger.info("Try-on request payload: {}", tryOnRequest.toString())
        
        val mediaType = "application/json".toMediaTypeOrNull()
        val requestBody = tryOnRequest.toString().toRequestBody(mediaType)
        
        val request = Request.Builder()
            .url(lightxTryOnUrl)
            .post(requestBody)
            .addHeader("Content-Type", "application/json")
            .addHeader("x-api-key", lightxApiKey)
            .build()
        
        val response = okHttpClient.newCall(request).execute()
        response.use {
            if (!it.isSuccessful) {
                val errorBody = it.body?.string() ?: "No error body"
                logger.error("LightX try-on API request failed: {} - {}", it.code, errorBody)
                throw RuntimeException("LightX try-on API error: ${it.code} - $errorBody")
            } else {
                val responseBody = it.body?.string() ?: ""
                logger.info("LightX try-on request response: {}", responseBody)
                
                if (responseBody.isBlank()) {
                    throw RuntimeException("LightX try-on API returned empty response")
                }
                
                val json = JSONObject(responseBody)
                val orderId = json.getJSONObject("body").getString("orderId")
                
                logger.info("Try-on request submitted successfully, orderId: {}", orderId)
                return orderId
            }
        }
    }
    
    private fun pollForResult(orderId: String): String {
        logger.info("Polling for try-on result, orderId: {}", orderId)
        
        var attempts = 0
        val maxAttempts = 10 // Increased from 5 to 10 for better reliability
        val waitTimeMs = 3000L // 3 seconds
        
        while (attempts < maxAttempts) {
            logger.info("Status check attempt {} of {}", attempts + 1, maxAttempts)
            
            val statusRequest = JSONObject().apply {
                put("orderId", orderId)
            }
            
            val mediaType = "application/json".toMediaTypeOrNull()
            val requestBody = statusRequest.toString().toRequestBody(mediaType)
            
            val request = Request.Builder()
                .url(lightxStatusUrl)
                .post(requestBody)
                .addHeader("Content-Type", "application/json")
                .addHeader("x-api-key", lightxApiKey)
                .build()
            
            val response = okHttpClient.newCall(request).execute()
            response.use {
                if (!it.isSuccessful) {
                    val errorBody = it.body?.string() ?: "No error body"
                    logger.error("LightX status API request failed: {} - {}", it.code, errorBody)
                    throw RuntimeException("LightX status API error: ${it.code} - $errorBody")
                } else {
                    val responseBody = it.body?.string() ?: ""
                    logger.info("LightX status response: {}", responseBody)
                    
                    if (responseBody.isBlank()) {
                        throw RuntimeException("LightX status API returned empty response")
                    }
                    
                    val json = JSONObject(responseBody)
                    val status = json.getJSONObject("body").getString("status")
                    
                    when (status.lowercase()) {
                        "completed", "active" -> {
                            val output = json.getJSONObject("body").optString("output", "")
                            if (output.isBlank()) {
                                if (status.lowercase() == "completed") {
                                    throw RuntimeException("LightX returned completed status but no output URL")
                                } else {
                                    logger.info("Try-on still processing (status: {}), waiting {} seconds...", status, waitTimeMs / 1000)
                                    attempts++
                                    if (attempts < maxAttempts) {
                                        Thread.sleep(waitTimeMs)
                                    }
                                    return@use // Continue to next iteration
                                }
                            }
                            logger.info("Try-on completed successfully (status: {}), output URL: {}", status, output)
                            return output
                        }
                        "failed" -> {
                            val errorMessage = json.getJSONObject("body").optString("error", "Unknown error")
                            throw RuntimeException("LightX try-on generation failed: $errorMessage")
                        }
                        "init" -> {
                            logger.info("Try-on still processing (status: {}), waiting {} seconds...", status, waitTimeMs / 1000)
                            attempts++
                            if (attempts < maxAttempts) {
                                Thread.sleep(waitTimeMs)
                            }
                        }
                        else -> {
                            logger.warn("Unknown status from LightX: {}", status)
                            attempts++
                            if (attempts < maxAttempts) {
                                Thread.sleep(waitTimeMs)
                            }
                        }
                    }
                }
            }
        }
        
        throw RuntimeException("LightX try-on generation timed out after $maxAttempts attempts (${maxAttempts * waitTimeMs / 1000} seconds)")
    }
    
    fun convertImageToBase64(imageUrl: String): String {
        logger.info("Converting image to base64: {}", imageUrl)
        
        return try {
            val imageBytes = downloadImageAsBytes(imageUrl)
            val base64String = Base64.getEncoder().encodeToString(imageBytes)
            logger.info("Successfully converted image to base64 (size: {} bytes)", base64String.length)
            base64String
        } catch (e: Exception) {
            logger.error("Failed to convert image to base64: {}", e.message, e)
            throw RuntimeException("Failed to convert image to base64: ${e.message}")
        }
    }
}
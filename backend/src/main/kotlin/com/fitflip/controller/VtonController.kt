package com.fitflip.controller

import com.fitflip.dto.TryOnRequest
import com.fitflip.dto.TryOnResponse
import com.fitflip.dto.ClothingCatalogResponse
import com.fitflip.dto.LightXResponse
import com.fitflip.service.VtonService
import com.fitflip.service.ClothingCatalogService
import org.slf4j.LoggerFactory
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Pageable
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api/vton")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class VtonController(
    private val vtonService: VtonService,
    private val clothingCatalogService: ClothingCatalogService
) {
    private val logger = LoggerFactory.getLogger(VtonController::class.java)

    @PostMapping("/user/{userId}/photo")
    fun uploadUserPhoto(
        @PathVariable userId: Long,
        @RequestParam("userImage") userImage: MultipartFile
    ): ResponseEntity<Any> {
        logger.info("Photo upload request for user: {}, userImage: {}", 
                    userId, userImage.originalFilename)
        return try {
            if (userId <= 0) {
                logger.warn("Invalid user ID: {}", userId)
                return ResponseEntity.badRequest().body(mapOf("error" to "Invalid user ID"))
            }
            if (userImage.isEmpty) {
                logger.warn("Empty user image for user: {}", userId)
                return ResponseEntity.badRequest().body(mapOf("error" to "User image is empty"))
            }
            val result = vtonService.uploadUserPhoto(userId, userImage)
            ResponseEntity.ok(mapOf(
                "userId" to result.userId,
                "photoUrl" to result.photoUrl
            ))
        } catch (e: IllegalArgumentException) {
            logger.error("Validation error for user: {}: {}", userId, e.message)
            ResponseEntity.badRequest().body(mapOf("error" to (e.message ?: "Invalid input")))
        } catch (e: RuntimeException) {
            logger.error("Runtime error during photo upload for user: {}: {}", userId, e.message, e)
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(mapOf("error" to "Photo upload failed: ${e.message}"))
        } catch (e: Exception) {
            logger.error("Unexpected error during photo upload for user: {}: {}", userId, e.message, e)
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(mapOf("error" to "Photo upload failed: ${e.message}"))
        }
    }

    @PostMapping("/try-on")
    fun tryOn(@RequestBody request: TryOnRequest): ResponseEntity<TryOnResponse> {
        logger.info("Try-on request for user: {}, clothing: {}", request.userId, request.clothingId)
        return try {
            val response = vtonService.generateTryOn(request.userId, request.clothingId, request.imageUrl)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Try-on validation failed: {}", e.message)
            ResponseEntity.badRequest().body(
                TryOnResponse(request.userId, request.clothingId, "", e.message ?: "Try-on failed")
            )
        } catch (e: RuntimeException) {
            logger.error("Try-on runtime error: {}", e.message, e)
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                TryOnResponse(request.userId, request.clothingId, "", "Try-on failed: ${e.message}")
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during try-on: {}", e.message, e)
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                TryOnResponse(request.userId, request.clothingId, "", "Try-on failed. Please try again.")
            )
        }
    }

    @PostMapping("/try-on/gallery")
    fun tryOnFromGallery(
        @RequestParam("userId") userId: Long,
        @RequestParam("clothingImage") clothingImage: MultipartFile
    ): ResponseEntity<Any> {
        logger.info("=== GALLERY TRY-ON CONTROLLER REQUEST START ===")
        logger.info("Gallery try-on request received")
        logger.info("Request parameters:")
        logger.info("  - userId: {}", userId)
        logger.info("  - clothingImage filename: {}", clothingImage.originalFilename)
        logger.info("  - clothingImage size: {} bytes", clothingImage.size)
        logger.info("  - clothingImage content type: {}", clothingImage.contentType)
        logger.info("  - clothingImage isEmpty: {}", clothingImage.isEmpty)
        
        return try {
            // Validate userId
            if (userId <= 0) {
                logger.warn("INVALID USER ID: userId={} is not valid (must be > 0)", userId)
                return ResponseEntity.badRequest().body(mapOf("error" to "Invalid user ID"))
            }
            logger.info("User ID validation passed: {}", userId)
            
            // Validate clothing image
            if (clothingImage.isEmpty) {
                logger.warn("EMPTY CLOTHING IMAGE: clothingImage is empty for user: {}", userId)
                return ResponseEntity.badRequest().body(mapOf("error" to "Clothing image is empty"))
            }
            logger.info("Clothing image validation passed")
            
            logger.info("Calling VtonService.generateTryOnFromGallery for user: {}", userId)
            val result = vtonService.generateTryOnFromGallery(userId, clothingImage)
            
            logger.info("=== GALLERY TRY-ON CONTROLLER SUCCESS ===")
            logger.info("Gallery try-on completed successfully for user: {}", userId)
            logger.info("Generated try-on URL: {}", result.tryOnUrl)
            
            // Convert the result image to base64
            val base64Image = vtonService.convertImageToBase64(result.tryOnUrl)
            
            ResponseEntity.ok(LightXResponse(
                status = "success",
                image = base64Image
            ))
            
        } catch (e: IllegalArgumentException) {
            logger.error("=== GALLERY TRY-ON CONTROLLER VALIDATION ERROR ===")
            logger.error("Validation error for user: {}: {}", userId, e.message)
            logger.error("Exception type: {}", e.javaClass.simpleName)
            logger.error("Stack trace:", e)
            ResponseEntity.badRequest().body(LightXResponse(
                status = "error",
                image = "",
                error = e.message ?: "Invalid input"
            ))
            
        } catch (e: org.springframework.web.server.ResponseStatusException) {
            logger.error("=== GALLERY TRY-ON CONTROLLER RESPONSE STATUS ERROR ===")
            logger.error("ResponseStatusException for user: {}", userId)
            logger.error("Status code: {}", e.statusCode)
            logger.error("Reason: {}", e.reason)
            logger.error("Stack trace:", e)
            
            when (e.statusCode) {
                HttpStatus.NOT_FOUND -> {
                    logger.error("User not found error - returning 404")
                    ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(LightXResponse(
                            status = "error",
                            image = "",
                            error = "User not found"
                        ))
                }
                HttpStatus.BAD_REQUEST -> {
                    logger.error("Bad request error - returning 400")
                    ResponseEntity.badRequest()
                        .body(LightXResponse(
                            status = "error",
                            image = "",
                            error = e.reason ?: "Bad request"
                        ))
                }
                HttpStatus.BAD_GATEWAY -> {
                    logger.error("Bad gateway error - returning 502")
                    ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                        .body(LightXResponse(
                            status = "error",
                            image = "",
                            error = "LightX API error: ${e.reason}"
                        ))
                }
                else -> {
                    logger.error("Unknown ResponseStatusException - returning 500")
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(LightXResponse(
                            status = "error",
                            image = "",
                            error = "Try-on failed: ${e.reason}"
                        ))
                }
            }
            
        } catch (e: Exception) {
            logger.error("=== GALLERY TRY-ON CONTROLLER UNEXPECTED ERROR ===")
            logger.error("Unexpected error during gallery try-on for user: {}", userId)
            logger.error("Exception type: {}", e.javaClass.simpleName)
            logger.error("Exception message: {}", e.message)
            logger.error("Full stack trace:", e)
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(LightXResponse(
                    status = "error",
                    image = "",
                    error = "Gallery try-on failed: ${e.message}"
                ))
        }
    }

    @GetMapping("/clothing")
    fun getClothing(
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "20") size: Int
    ): ResponseEntity<Page<ClothingCatalogResponse>> {
        logger.info("Get clothing request - page: $page, size: $size")
        
        return try {
            val pageable: Pageable = PageRequest.of(page, size)
            val clothingItems = clothingCatalogService.getCatalogItems(pageable)
            ResponseEntity.ok(clothingItems)
        } catch (e: Exception) {
            logger.error("Failed to fetch clothing items: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
}
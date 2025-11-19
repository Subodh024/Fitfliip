package com.fitflip.controller

import com.fitflip.dto.SwipeRequest
import com.fitflip.dto.SwipeResponse
import com.fitflip.service.SwipeTryOnService
import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class SwipeController(
    private val swipeTryOnService: SwipeTryOnService
) {
    
    private val logger = LoggerFactory.getLogger(SwipeController::class.java)
    
    /**
     * Swipe & Try-On Loop - Main endpoint
     * POST /api/swipe
     */
    @PostMapping("/swipe")
    fun processSwipe(@Valid @RequestBody request: SwipeRequest): ResponseEntity<SwipeResponse> {
        logger.info("Swipe request received - user: ${request.userId}, clothing: ${request.clothingId}, action: ${request.action}")
        
        return try {
            val response = swipeTryOnService.processSwipe(request)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Swipe processing failed: ${e.message}")
            ResponseEntity.badRequest().body(
                SwipeResponse(
                    userId = request.userId,
                    clothingId = request.clothingId,
                    action = request.action.name,
                    message = e.message ?: "Swipe processing failed"
                )
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during swipe processing: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                SwipeResponse(
                    userId = request.userId,
                    clothingId = request.clothingId,
                    action = request.action.name,
                    message = "Internal server error"
                )
            )
        }
    }
    
    /**
     * Get user's swipe history
     * GET /api/swipe/history/{userId}
     */
    @GetMapping("/swipe/history/{userId}")
    fun getSwipeHistory(@PathVariable userId: Long): ResponseEntity<List<Any>> {
        logger.info("Get swipe history request for user: $userId")
        
        return try {
            val swipeHistory = swipeTryOnService.getSwipeHistory(userId)
            ResponseEntity.ok(swipeHistory)
        } catch (e: Exception) {
            logger.error("Failed to fetch swipe history: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Get user's liked items
     * GET /api/swipe/liked/{userId}
     */
    @GetMapping("/swipe/liked/{userId}")
    fun getLikedItems(@PathVariable userId: Long): ResponseEntity<List<Long>> {
        logger.info("Get liked items request for user: $userId")
        
        return try {
            val likedItems = swipeTryOnService.getLikedItems(userId)
            ResponseEntity.ok(likedItems)
        } catch (e: Exception) {
            logger.error("Failed to fetch liked items: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Get user's disliked items
     * GET /api/swipe/disliked/{userId}
     */
    @GetMapping("/swipe/disliked/{userId}")
    fun getDislikedItems(@PathVariable userId: Long): ResponseEntity<List<Long>> {
        logger.info("Get disliked items request for user: $userId")
        
        return try {
            val dislikedItems = swipeTryOnService.getDislikedItems(userId)
            ResponseEntity.ok(dislikedItems)
        } catch (e: Exception) {
            logger.error("Failed to fetch disliked items: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Check if user has swiped on an item
     * GET /api/swipe/check/{userId}/{clothingId}
     */
    @GetMapping("/swipe/check/{userId}/{clothingId}")
    fun hasUserSwipedOnItem(
        @PathVariable userId: Long,
        @PathVariable clothingId: Long
    ): ResponseEntity<Map<String, Boolean>> {
        logger.info("Check swipe status request - user: $userId, clothing: $clothingId")
        
        return try {
            val hasSwiped = swipeTryOnService.hasUserSwipedOnItem(userId, clothingId)
            ResponseEntity.ok(mapOf("hasSwiped" to hasSwiped))
        } catch (e: Exception) {
            logger.error("Failed to check swipe status: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
}





package com.fitflip.service

import com.fitflip.dto.SwipeRequest
import com.fitflip.dto.SwipeResponse
import com.fitflip.entity.SwipeAction
import com.fitflip.entity.SwipeHistory
import com.fitflip.repository.SwipeHistoryRepository
import com.fitflip.repository.UserProfileRepository
import com.fitflip.repository.ClothingCatalogRepository
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
@Transactional
class SwipeTryOnService(
    private val swipeHistoryRepository: SwipeHistoryRepository,
    private val userProfileRepository: UserProfileRepository,
    private val clothingCatalogRepository: ClothingCatalogRepository,
    private val vtonService: VtonService
) {
    
    private val logger = LoggerFactory.getLogger(SwipeTryOnService::class.java)
    
    /**
     * Swipe & Try-On Loop - Main workflow
     * Trigger: /api/swipe with { user_id, clothing_id, action }
     */
    fun processSwipe(request: SwipeRequest): SwipeResponse {
        logger.info("Processing swipe for user: ${request.userId}, clothing: ${request.clothingId}, action: ${request.action}")
        
        // Validate user exists
        val userProfile = userProfileRepository.findById(request.userId)
            .orElseThrow { IllegalArgumentException("User not found with ID: ${request.userId}") }
        
        // Validate clothing item exists
        val clothingItem = clothingCatalogRepository.findById(request.clothingId)
            .orElseThrow { IllegalArgumentException("Clothing item not found with ID: ${request.clothingId}") }
        
        // Allow re-swiping on items - update existing swipe history instead of blocking
        val existingSwipe = swipeHistoryRepository.findByUserIdAndClothingId(request.userId, request.clothingId)
        
        var tryOnUrl: String? = null
        
        // If action is LIKE (swipe right), generate try-on using VTON
        if (request.action == SwipeAction.LIKE) {
            logger.info("Item liked by user: ${request.userId}. Generating try-on with VTON...")
            
            // Check if user has a photo for try-on
            val photoUrl = userProfile.photoUrl
            if (photoUrl.isNullOrBlank()) {
                logger.warn("User ${request.userId} has no photo. Skipping try-on generation.")
            } else {
                try {
                    // Generate try-on using VTON
                    val tryOnResponse = vtonService.generateTryOn(
                        userId = request.userId,
                        clothingId = request.clothingId,
                        userImageUrl = photoUrl
                    )
                    tryOnUrl = tryOnResponse.tryOnUrl
                    logger.info("Try-on generated successfully for user: ${request.userId}, clothing: ${request.clothingId}")
                } catch (e: Exception) {
                    logger.error("Failed to generate try-on for user: ${request.userId}, clothing: ${request.clothingId}. Error: ${e.message}")
                    // Continue with swipe processing even if try-on fails
                }
            }
        }
        
        // Save or update swipe event in history
        val swipeHistory = if (existingSwipe != null) {
            // Update existing swipe
            existingSwipe.copy(
                action = request.action,
                tryOnUrl = tryOnUrl,
                timestamp = java.time.LocalDateTime.now()
            )
        } else {
            // Create new swipe
            SwipeHistory(
                userId = request.userId,
                clothingId = request.clothingId,
                action = request.action,
                tryOnUrl = tryOnUrl
            )
        }
        
        swipeHistoryRepository.save(swipeHistory)
        logger.info("Swipe event saved to history")
        
        return SwipeResponse(
            userId = request.userId,
            clothingId = request.clothingId,
            action = request.action.name,
            tryOnUrl = tryOnUrl,
            message = if (request.action == SwipeAction.LIKE) {
                if (tryOnUrl != null) {
                    "Item liked and try-on generated successfully!"
                } else {
                    "Item liked. Upload a photo to enable try-on generation."
                }
            } else {
                "Item disliked"
            }
        )
    }
    
    fun getSwipeHistory(userId: Long): List<SwipeHistory> {
        return swipeHistoryRepository.findByUserIdOrderByTimestampDesc(userId)
    }
    
    fun getLikedItems(userId: Long): List<Long> {
        return swipeHistoryRepository.findLikedClothingIds(userId, SwipeAction.LIKE)
    }
    
    fun getDislikedItems(userId: Long): List<Long> {
        return swipeHistoryRepository.findDislikedClothingIds(userId, SwipeAction.DISLIKE)
    }
    
    fun hasUserSwipedOnItem(userId: Long, clothingId: Long): Boolean {
        return swipeHistoryRepository.existsByUserIdAndClothingId(userId, clothingId)
    }
}





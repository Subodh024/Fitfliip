package com.fitflip.service

import com.fitflip.dto.ClothingCatalogResponse
import com.fitflip.dto.RecommendationRequest
import com.fitflip.dto.RecommendationResponse
import com.fitflip.entity.ClothingCatalog
import com.fitflip.entity.SwipeAction
import com.fitflip.repository.ClothingCatalogRepository
import com.fitflip.repository.SwipeHistoryRepository
import com.fitflip.repository.UserProfileRepository
import org.slf4j.LoggerFactory
import org.springframework.data.domain.PageRequest
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
@Transactional(readOnly = true)
class RecommendationService(
    private val clothingCatalogRepository: ClothingCatalogRepository,
    private val swipeHistoryRepository: SwipeHistoryRepository,
    private val userProfileRepository: UserProfileRepository
) {
    
    private val logger = LoggerFactory.getLogger(RecommendationService::class.java)
    
    /**
     * Recommendation Loop - Main workflow
     * Trigger: After N swipes (/api/recommend)
     */
    fun getRecommendations(request: RecommendationRequest): RecommendationResponse {
        logger.info("Generating recommendations for user: ${request.userId}")
        
        // Validate user exists
        userProfileRepository.findById(request.userId)
            .orElseThrow { IllegalArgumentException("User not found with ID: ${request.userId}") }
        
        // Get user's swipe history
        val swipeHistory = swipeHistoryRepository.findByUserIdOrderByTimestampDesc(request.userId)
        
        if (swipeHistory.isEmpty()) {
            logger.info("No swipe history found for user: ${request.userId}, returning popular items")
            return getPopularItemsRecommendations(request)
        }
        
        // Analyze swipe history for preferences
        val preferences = analyzeUserPreferences(swipeHistory)
        logger.info("User preferences analyzed: $preferences")
        
        // Generate recommendations based on preferences
        val recommendations = generateRecommendations(request.userId, preferences, request.limit)
        
        return RecommendationResponse(
            userId = request.userId,
            recommendations = recommendations,
            algorithm = "preference-based",
            confidence = calculateConfidence(preferences)
        )
    }
    
    private fun analyzeUserPreferences(swipeHistory: List<com.fitflip.entity.SwipeHistory>): Map<String, Any> {
        val likedItems = swipeHistory.filter { it.action == SwipeAction.LIKE }
        val dislikedItems = swipeHistory.filter { it.action == SwipeAction.DISLIKE }
        
        // Get clothing details for liked items
        val likedClothingIds = likedItems.map { it.clothingId }
        val likedClothingItems = clothingCatalogRepository.findAllById(likedClothingIds)
        
        // Analyze preferences
        val preferences = mutableMapOf<String, Any>()
        
        // Category preferences
        val categoryCounts = likedClothingItems.groupingBy { it.category }.eachCount()
        preferences["preferred_categories"] = categoryCounts
        
        // Brand preferences
        val brandCounts = likedClothingItems.groupingBy { it.brandId }.eachCount()
        preferences["preferred_brands"] = brandCounts
        
        // Price range preferences
        val prices = likedClothingItems.map { it.price }
        preferences["price_range"] = mapOf(
            "min" to prices.minOrNull(),
            "max" to prices.maxOrNull(),
            "avg" to prices.map { it.toDouble() }.average()
        )
        
        // Color preferences
        val colorCounts = likedClothingItems.groupingBy { it.color }.eachCount()
        preferences["preferred_colors"] = colorCounts
        
        // Disliked items to avoid
        val dislikedClothingIds = dislikedItems.map { it.clothingId }
        preferences["disliked_items"] = dislikedClothingIds
        
        return preferences
    }
    
    private fun generateRecommendations(
        userId: Long,
        preferences: Map<String, Any>,
        limit: Int
    ): List<ClothingCatalogResponse> {
        val pageable = PageRequest.of(0, limit * 3) // Get more items to filter
        val allItems = clothingCatalogRepository.findByIsActiveTrue(pageable)
        
        // Get already swiped items to exclude
        val swipedItems = swipeHistoryRepository.findByUserIdOrderByTimestampDesc(userId)
            .map { it.clothingId }
        
        // Score and rank items
        val scoredItems = allItems.map { item ->
            val score = calculateItemScore(item, preferences, swipedItems)
            Pair(item, score)
        }.filter { it.second > 0 }
            .sortedByDescending { it.second }
            .take(limit)
        
        return scoredItems.map { (item, _) ->
            ClothingCatalogResponse(
                id = item.id,
                brandId = item.brandId,
                name = item.name,
                description = item.description,
                assetUrl = item.assetUrl,
                price = item.price,
                sizes = item.sizes,
                fabric = item.fabric,
                stockQuantity = item.stockQuantity,
                category = item.category,
                color = item.color,
                createdAt = item.createdAt,
                isActive = item.isActive
            )
        }
    }
    
    private fun calculateItemScore(
        item: ClothingCatalog,
        preferences: Map<String, Any>,
        swipedItems: List<Long>
    ): Double {
        var score = 0.0
        
        // Exclude already swiped items
        if (swipedItems.contains(item.id)) {
            return 0.0
        }
        
        // Category preference score
        val preferredCategories = preferences["preferred_categories"] as? Map<String, Int> ?: emptyMap()
        val categoryScore = preferredCategories[item.category] ?: 0
        score += categoryScore * 2.0
        
        // Brand preference score
        val preferredBrands = preferences["preferred_brands"] as? Map<Long, Int> ?: emptyMap()
        val brandScore = preferredBrands[item.brandId] ?: 0
        score += brandScore * 1.5
        
        // Color preference score
        val preferredColors = preferences["preferred_colors"] as? Map<String, Int> ?: emptyMap()
        val colorScore = preferredColors[item.color] ?: 0
        score += colorScore * 1.0
        
        // Price preference score
        val priceRange = preferences["price_range"] as? Map<String, Any> ?: emptyMap()
        val avgPrice = priceRange["avg"] as? Double ?: 0.0
        if (avgPrice > 0) {
            val priceDiff = kotlin.math.abs(item.price.toDouble() - avgPrice) / avgPrice
            score += (1.0 - priceDiff) * 1.0
        }
        
        // Stock availability bonus
        if (item.stockQuantity > 0) {
            score += 0.5
        }
        
        return score
    }
    
    private fun calculateConfidence(preferences: Map<String, Any>): Double {
        val likedCategories = (preferences["preferred_categories"] as? Map<String, Int>)?.size ?: 0
        val likedBrands = (preferences["preferred_brands"] as? Map<Long, Int>)?.size ?: 0
        
        // Simple confidence calculation based on data availability
        return when {
            likedCategories >= 3 && likedBrands >= 2 -> 0.9
            likedCategories >= 2 && likedBrands >= 1 -> 0.7
            likedCategories >= 1 -> 0.5
            else -> 0.3
        }
    }
    
    private fun getPopularItemsRecommendations(request: RecommendationRequest): RecommendationResponse {
        logger.info("Generating popular items recommendations for new user: ${request.userId}")
        
        val pageable = PageRequest.of(0, request.limit)
        val popularItems = clothingCatalogRepository.findByIsActiveTrue(pageable)
        
        val recommendations = popularItems.content.map { item ->
            ClothingCatalogResponse(
                id = item.id,
                brandId = item.brandId,
                name = item.name,
                description = item.description,
                assetUrl = item.assetUrl,
                price = item.price,
                sizes = item.sizes,
                fabric = item.fabric,
                stockQuantity = item.stockQuantity,
                category = item.category,
                color = item.color,
                createdAt = item.createdAt,
                isActive = item.isActive
            )
        }
        
        return RecommendationResponse(
            userId = request.userId,
            recommendations = recommendations,
            algorithm = "popular-items",
            confidence = 0.3
        )
    }
}


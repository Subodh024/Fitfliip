package com.fitflip.controller

import com.fitflip.dto.RecommendationRequest
import com.fitflip.dto.RecommendationResponse
import com.fitflip.service.RecommendationService
import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class RecommendationController(
    private val recommendationService: RecommendationService
) {
    
    private val logger = LoggerFactory.getLogger(RecommendationController::class.java)
    
    /**
     * Recommendation Loop - Main endpoint
     * POST /api/recommend
     */
    @PostMapping("/recommend")
    fun getRecommendations(@Valid @RequestBody request: RecommendationRequest): ResponseEntity<RecommendationResponse> {
        logger.info("Recommendation request received for user: ${request.userId}, limit: ${request.limit}")
        
        return try {
            val response = recommendationService.getRecommendations(request)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Recommendation generation failed: ${e.message}")
            ResponseEntity.badRequest().body(
                RecommendationResponse(
                    userId = request.userId,
                    recommendations = emptyList(),
                    algorithm = "error",
                    confidence = 0.0
                )
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during recommendation generation: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                RecommendationResponse(
                    userId = request.userId,
                    recommendations = emptyList(),
                    algorithm = "error",
                    confidence = 0.0
                )
            )
        }
    }
    
    /**
     * Get recommendations with query parameters
     * GET /api/recommend/{userId}?limit=10
     */
    @GetMapping("/recommend/{userId}")
    fun getRecommendationsByUserId(
        @PathVariable userId: Long,
        @RequestParam(defaultValue = "10") limit: Int
    ): ResponseEntity<RecommendationResponse> {
        logger.info("Get recommendations request for user: $userId, limit: $limit")
        
        val request = RecommendationRequest(userId = userId, limit = limit)
        return getRecommendations(request)
    }
}





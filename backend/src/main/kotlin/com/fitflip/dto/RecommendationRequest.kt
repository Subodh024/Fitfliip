package com.fitflip.dto

import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Positive

data class RecommendationRequest(
    @field:NotNull(message = "User ID is required")
    val userId: Long,
    
    @field:Positive(message = "Limit must be positive")
    val limit: Int = 10
)






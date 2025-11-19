package com.fitflip.dto

data class RecommendationResponse(
    val userId: Long,
    val recommendations: List<ClothingCatalogResponse>,
    val algorithm: String,
    val confidence: Double
)






package com.fitflip.dto

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull

data class TryOnRequest(
    @field:NotNull(message = "User ID is required")
    val userId: Long,
    
    @field:NotNull(message = "Clothing ID is required")
    val clothingId: Long,
    
    @field:NotBlank(message = "Image URL is required")
    val imageUrl: String
)

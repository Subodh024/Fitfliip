package com.fitflip.dto

import jakarta.validation.constraints.NotNull
import com.fitflip.entity.SwipeAction

data class SwipeRequest(
    @field:NotNull(message = "User ID is required")
    val userId: Long,
    
    @field:NotNull(message = "Clothing ID is required")
    val clothingId: Long,
    
    @field:NotNull(message = "Action is required")
    val action: SwipeAction
)






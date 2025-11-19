package com.fitflip.dto

import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Positive

data class AddToCartRequest(
    @field:NotNull(message = "User ID is required")
    val userId: Long,
    
    @field:NotNull(message = "Clothing ID is required")
    val clothingId: Long,
    
    @field:NotNull(message = "Quantity is required")
    @field:Positive(message = "Quantity must be positive")
    val quantity: Int = 1,
    
    val selectedSize: String? = null
)

data class UpdateCartRequest(
    @field:NotNull(message = "Cart ID is required")
    val cartId: Long,
    
    @field:NotNull(message = "Quantity is required")
    @field:Positive(message = "Quantity must be positive")
    val quantity: Int
)





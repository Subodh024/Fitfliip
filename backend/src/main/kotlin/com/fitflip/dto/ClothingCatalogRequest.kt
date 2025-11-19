package com.fitflip.dto

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Positive
import java.math.BigDecimal

data class ClothingCatalogRequest(
    @field:NotNull(message = "Brand ID is required")
    val brandId: Long,
    
    @field:NotBlank(message = "Name is required")
    val name: String,
    
    val description: String? = null,
    
    @field:NotBlank(message = "Asset URL is required")
    val assetUrl: String,
    
    @field:NotNull(message = "Price is required")
    @field:Positive(message = "Price must be positive")
    val price: BigDecimal,
    
    @field:NotBlank(message = "Sizes are required")
    val sizes: String, // JSON array of available sizes
    
    val fabric: String? = null,
    
    @field:NotNull(message = "Stock quantity is required")
    @field:Positive(message = "Stock quantity must be positive")
    val stockQuantity: Int,
    
    val category: String? = null,
    
    val color: String? = null
)





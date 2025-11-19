package com.fitflip.dto

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull

data class CheckoutRequest(
    @field:NotNull(message = "User ID is required")
    val userId: Long,
    
    @field:NotBlank(message = "Payment method is required")
    val paymentMethod: String, // "stripe", "esewa", "khalti", etc.
    
    @field:NotBlank(message = "Shipping address is required")
    val shippingAddress: String, // JSON string with address details
    
    val paymentToken: String? = null // For tokenized payments
)

data class CheckoutResponse(
    val orderId: Long,
    val paymentStatus: String,
    val paymentUrl: String? = null,
    val message: String
)





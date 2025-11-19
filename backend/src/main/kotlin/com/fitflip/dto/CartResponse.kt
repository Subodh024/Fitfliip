package com.fitflip.dto

import java.math.BigDecimal
import java.time.LocalDateTime

data class CartItemResponse(
    val id: Long,
    val userId: Long,
    val clothingId: Long,
    val clothingName: String,
    val clothingImage: String,
    val price: BigDecimal,
    val quantity: Int,
    val selectedSize: String?,
    val subtotal: BigDecimal
)

data class CartResponse(
    val userId: Long,
    val items: List<CartItemResponse>,
    val subtotal: BigDecimal,
    val shipping: BigDecimal,
    val total: BigDecimal
)

data class AddToCartResponse(
    val success: Boolean,
    val message: String,
    val cartItem: CartItemResponse?
)





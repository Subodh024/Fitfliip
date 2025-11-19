package com.fitflip.dto

data class SwipeResponse(
    val userId: Long,
    val clothingId: Long,
    val action: String,
    val tryOnUrl: String? = null,
    val message: String
)






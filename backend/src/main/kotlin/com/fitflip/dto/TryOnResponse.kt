package com.fitflip.dto

data class TryOnResponse(
    val userId: Long,
    val clothingId: Long,
    val tryOnUrl: String,
    val message: String = "Try-on generated successfully"
)
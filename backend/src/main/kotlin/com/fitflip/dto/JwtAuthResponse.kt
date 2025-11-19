package com.fitflip.dto

data class JwtAuthResponse(
    val token: String,
    val userId: Long,
    val email: String,
    val name: String,
    val photoUrl: String?
)
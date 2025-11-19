package com.fitflip.dto

data class LightXResponse(
    val status: String,
    val image: String, // base64 encoded image
    val error: String? = null
)

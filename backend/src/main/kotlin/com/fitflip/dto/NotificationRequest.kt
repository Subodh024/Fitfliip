package com.fitflip.dto

import com.fitflip.entity.NotificationType
import com.fitflip.entity.NotificationChannel
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull

data class NotificationRequest(
    @field:NotNull(message = "User ID is required")
    val userId: Long,
    
    @field:NotNull(message = "Notification type is required")
    val notificationType: NotificationType,
    
    @field:NotBlank(message = "Title is required")
    val title: String,
    
    @field:NotBlank(message = "Message is required")
    val message: String,
    
    @field:NotNull(message = "Channel is required")
    val channel: NotificationChannel
)

data class NotificationResponse(
    val notificationId: Long,
    val status: String,
    val message: String
)





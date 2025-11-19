package com.fitflip.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "notification_log")
data class NotificationLog(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,
    
    @Column(name = "user_id", nullable = false)
    val userId: Long,
    
    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false)
    val notificationType: NotificationType,
    
    @Column(name = "title", nullable = false)
    val title: String,
    
    @Column(name = "message", columnDefinition = "TEXT")
    val message: String,
    
    @Enumerated(EnumType.STRING)
    @Column(name = "channel", nullable = false)
    val channel: NotificationChannel,
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    val status: NotificationStatus = NotificationStatus.PENDING,
    
    @Column(name = "external_id")
    val externalId: String? = null, // ID from external service (FCM, SendGrid)
    
    @Column(name = "sent_at")
    val sentAt: LocalDateTime? = null,
    
    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
) {
    // Default constructor for JPA
    constructor() : this(
        id = 0,
        userId = 0,
        notificationType = NotificationType.GENERAL,
        title = "",
        message = "",
        channel = NotificationChannel.PUSH,
        status = NotificationStatus.PENDING,
        externalId = null,
        sentAt = null,
        createdAt = LocalDateTime.now()
    )
}

enum class NotificationType {
    NEW_ITEM, BACK_IN_STOCK, ORDER_UPDATE, RECOMMENDATION, GENERAL
}

enum class NotificationChannel {
    PUSH, EMAIL, SMS
}

enum class NotificationStatus {
    PENDING, SENT, FAILED, DELIVERED
}






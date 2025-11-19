package com.fitflip.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "swipe_history")
data class SwipeHistory(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,
    
    @Column(name = "user_id", nullable = false)
    val userId: Long,
    
    @Column(name = "clothing_id", nullable = false)
    val clothingId: Long,
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    val action: SwipeAction,
    
    @Column(name = "timestamp", nullable = false)
    val timestamp: LocalDateTime = LocalDateTime.now(),
    
    @Column(name = "try_on_url")
    val tryOnUrl: String? = null // URL of the generated try-on image if action is LIKE
) {
    // Default constructor for JPA
    constructor() : this(
        id = 0,
        userId = 0,
        clothingId = 0,
        action = SwipeAction.DISLIKE,
        timestamp = LocalDateTime.now(),
        tryOnUrl = null
    )
}

enum class SwipeAction {
    LIKE, DISLIKE
}


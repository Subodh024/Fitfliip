package com.fitflip.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "cart")
data class Cart(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,
    
    @Column(name = "user_id", nullable = false)
    val userId: Long,
    
    @Column(name = "clothing_id", nullable = false)
    val clothingId: Long,
    
    @Column(nullable = false)
    val quantity: Int = 1,
    
    @Column(name = "selected_size")
    val selectedSize: String? = null,
    
    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),
    
    @Column(name = "updated_at")
    val updatedAt: LocalDateTime? = null
) {
    // Default constructor for JPA
    constructor() : this(
        id = 0,
        userId = 0,
        clothingId = 0,
        quantity = 1,
        selectedSize = null,
        createdAt = LocalDateTime.now(),
        updatedAt = null
    )
}




package com.fitflip.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "brands")
data class Brand(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false)
    val name: String,

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(name = "is_active", nullable = false)
    val isActive: Boolean = true
) {
    // Default constructor for JPA
    constructor() : this(
        id = 0,
        name = "",
        createdAt = LocalDateTime.now(),
        isActive = true
    )
}


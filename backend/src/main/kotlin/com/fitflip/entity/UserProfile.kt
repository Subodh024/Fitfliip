package com.fitflip.entity

import jakarta.persistence.*
import java.time.LocalDateTime
import org.springframework.data.annotation.PersistenceCreator

@Entity
@Table(name = "user_profile")
data class UserProfile(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(unique = true, nullable = false)
    val email: String,

    @Column(nullable = false)
    val name: String,

    @Column(nullable = false)
    val password: String,

    @Column(name = "photo_url")
    var photoUrl: String? = null,

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(name = "updated_at")
    var updatedAt: LocalDateTime? = null,

    @Column(name = "is_active", nullable = false)
    val isActive: Boolean = true
) {
    // Default constructor for JPA
    constructor() : this(
        id = 0,
        email = "",
        name = "",
        password = "",
        photoUrl = null,
        createdAt = LocalDateTime.now(),
        updatedAt = null,
        isActive = true
    )
}
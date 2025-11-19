package com.fitflip.entity

import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDateTime

@Entity
@Table(name = "clothing_catalog")
data class ClothingCatalog(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(name = "brand_id", nullable = false)
    val brandId: Long,

    @Column(nullable = false)
    val name: String,

    @Column(columnDefinition = "TEXT")
    val description: String? = null,

    @Column(name = "asset_url", nullable = false)
    val assetUrl: String,

    @Column(nullable = false, precision = 10, scale = 2)
    val price: BigDecimal,

    @Column(nullable = false, columnDefinition = "TEXT")
    val sizes: String,

    @Column(columnDefinition = "TEXT")
    val fabric: String? = null,

    @Column(name = "stock_quantity", nullable = false)
    val stockQuantity: Int = 0,

    @Column(length = 255)
    val category: String? = null,

    @Column(length = 50)
    val color: String? = null,

    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(name = "updated_at")
    val updatedAt: LocalDateTime? = null,

    @Column(name = "is_active", nullable = false)
    val isActive: Boolean = true
) {
    // Default constructor for JPA
    constructor() : this(
        id = 0,
        brandId = 0,
        name = "",
        description = null,
        assetUrl = "",
        price = BigDecimal.ZERO,
        sizes = "",
        fabric = null,
        stockQuantity = 0,
        category = null,
        color = null,
        createdAt = LocalDateTime.now(),
        updatedAt = null,
        isActive = true
    )
}
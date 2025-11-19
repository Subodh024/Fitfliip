package com.fitflip.dto

import java.math.BigDecimal
import java.time.LocalDateTime

data class ClothingCatalogResponse(
    val id: Long,
    val brandId: Long,
    val name: String,
    val description: String?,
    val assetUrl: String,
    val price: BigDecimal,
    val sizes: String,
    val fabric: String?,
    val stockQuantity: Int,
    val category: String?,
    val color: String?,
    val createdAt: LocalDateTime,
    val isActive: Boolean
)

data class CatalogImportResponse(
    val importedCount: Int,
    val failedCount: Int,
    val message: String
)





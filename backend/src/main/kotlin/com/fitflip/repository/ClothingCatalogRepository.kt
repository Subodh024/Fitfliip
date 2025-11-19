package com.fitflip.repository

import com.fitflip.entity.ClothingCatalog
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface ClothingCatalogRepository : JpaRepository<ClothingCatalog, Long> {
    fun findByIsActive(isActive: Boolean): List<ClothingCatalog>
    fun findByCategoryAndIsActive(category: String, isActive: Boolean): List<ClothingCatalog>
    fun findByBrandIdAndIsActive(brandId: Long, isActive: Boolean): List<ClothingCatalog>
    
    @Query("SELECT c FROM ClothingCatalog c WHERE c.isActive = true ORDER BY c.createdAt DESC")
    fun findActiveClothingOrderByCreatedAt(): List<ClothingCatalog>
    
    // Add missing methods for pagination
    fun findByIsActive(isActive: Boolean, pageable: Pageable): Page<ClothingCatalog>
    fun findByCategoryAndIsActive(category: String, isActive: Boolean, pageable: Pageable): Page<ClothingCatalog>
    fun findByBrandIdAndIsActive(brandId: Long, isActive: Boolean, pageable: Pageable): Page<ClothingCatalog>
    
    // Add missing methods referenced in services
    @Query("SELECT c FROM ClothingCatalog c WHERE c.isActive = true")
    fun findByIsActiveTrue(pageable: Pageable): Page<ClothingCatalog>
    
    @Query("SELECT c FROM ClothingCatalog c WHERE c.category = :category")
    fun findByCategory(category: String, pageable: Pageable): Page<ClothingCatalog>
    
    @Query("SELECT c FROM ClothingCatalog c WHERE c.brandId = :brandId")
    fun findByBrandId(brandId: Long, pageable: Pageable): Page<ClothingCatalog>
}
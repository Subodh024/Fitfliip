package com.fitflip.service

import com.fitflip.dto.ClothingCatalogRequest
import com.fitflip.dto.ClothingCatalogResponse
import com.fitflip.dto.CatalogImportResponse
import com.fitflip.entity.ClothingCatalog
import com.fitflip.repository.ClothingCatalogRepository
import org.slf4j.LoggerFactory
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
@Transactional
class ClothingCatalogService(
    private val clothingCatalogRepository: ClothingCatalogRepository
) {
    
    private val logger = LoggerFactory.getLogger(ClothingCatalogService::class.java)
    
    /**
     * Clothing Catalog Loop - Main workflow
     * Trigger: /api/catalog/import or partner API webhook
     */
    fun importClothingItems(requests: List<ClothingCatalogRequest>): CatalogImportResponse {
        logger.info("Starting clothing catalog import workflow for ${requests.size} items")
        
        var importedCount = 0
        var failedCount = 0
        
        requests.forEach { request ->
            try {
                val clothingItem = ClothingCatalog(
                    brandId = request.brandId,
                    name = request.name,
                    description = request.description,
                    assetUrl = request.assetUrl,
                    price = request.price,
                    sizes = request.sizes,
                    fabric = request.fabric,
                    stockQuantity = request.stockQuantity,
                    category = request.category,
                    color = request.color
                )
                
                clothingCatalogRepository.save(clothingItem)
                importedCount++
                logger.debug("Imported clothing item: ${request.name}")
                
            } catch (e: Exception) {
                failedCount++
                logger.error("Failed to import clothing item: ${request.name}, error: ${e.message}")
            }
        }
        
        logger.info("Catalog import completed. Imported: $importedCount, Failed: $failedCount")
        
        return CatalogImportResponse(
            importedCount = importedCount,
            failedCount = failedCount,
            message = "Catalog import completed. $importedCount items imported successfully, $failedCount failed."
        )
    }
    
    /**
     * Get paginated catalog items for frontend swipe deck
     * Endpoint: /api/catalog
     */
    fun getCatalogItems(pageable: Pageable): Page<ClothingCatalogResponse> {
        logger.info("Fetching catalog items for swipe deck")
        
        val catalogItems = clothingCatalogRepository.findByIsActiveTrue(pageable)
        
        return catalogItems.map { item ->
            ClothingCatalogResponse(
                id = item.id,
                brandId = item.brandId,
                name = item.name,
                description = item.description,
                assetUrl = item.assetUrl,
                price = item.price,
                sizes = item.sizes,
                fabric = item.fabric,
                stockQuantity = item.stockQuantity,
                category = item.category,
                color = item.color,
                createdAt = item.createdAt,
                isActive = item.isActive
            )
        }
    }
    
    fun getCatalogItemsByCategory(category: String, pageable: Pageable): Page<ClothingCatalogResponse> {
        logger.info("Fetching catalog items for category: $category")
        
        val catalogItems = clothingCatalogRepository.findByCategory(category, pageable)
        
        return catalogItems.map { item ->
            ClothingCatalogResponse(
                id = item.id,
                brandId = item.brandId,
                name = item.name,
                description = item.description,
                assetUrl = item.assetUrl,
                price = item.price,
                sizes = item.sizes,
                fabric = item.fabric,
                stockQuantity = item.stockQuantity,
                category = item.category,
                color = item.color,
                createdAt = item.createdAt,
                isActive = item.isActive
            )
        }
    }
    
    fun getCatalogItemsByBrand(brandId: Long, pageable: Pageable): Page<ClothingCatalogResponse> {
        logger.info("Fetching catalog items for brand: $brandId")
        
        val catalogItems = clothingCatalogRepository.findByBrandId(brandId, pageable)
        
        return catalogItems.map { item ->
            ClothingCatalogResponse(
                id = item.id,
                brandId = item.brandId,
                name = item.name,
                description = item.description,
                assetUrl = item.assetUrl,
                price = item.price,
                sizes = item.sizes,
                fabric = item.fabric,
                stockQuantity = item.stockQuantity,
                category = item.category,
                color = item.color,
                createdAt = item.createdAt,
                isActive = item.isActive
            )
        }
    }
    
    fun getClothingItemById(id: Long): ClothingCatalogResponse? {
        return clothingCatalogRepository.findById(id).map { item ->
            ClothingCatalogResponse(
                id = item.id,
                brandId = item.brandId,
                name = item.name,
                description = item.description,
                assetUrl = item.assetUrl,
                price = item.price,
                sizes = item.sizes,
                fabric = item.fabric,
                stockQuantity = item.stockQuantity,
                category = item.category,
                color = item.color,
                createdAt = item.createdAt,
                isActive = item.isActive
            )
        }.orElse(null)
    }
    
    fun updateStockQuantity(clothingId: Long, newQuantity: Int): Boolean {
        return try {
            val clothingItem = clothingCatalogRepository.findById(clothingId)
                .orElseThrow { IllegalArgumentException("Clothing item not found with ID: $clothingId") }
            
            val updatedItem = clothingItem.copy(
                stockQuantity = newQuantity,
                updatedAt = LocalDateTime.now()
            )
            
            clothingCatalogRepository.save(updatedItem)
            logger.info("Updated stock quantity for clothing item $clothingId to $newQuantity")
            true
        } catch (e: Exception) {
            logger.error("Failed to update stock quantity for clothing item $clothingId: ${e.message}")
            false
        }
    }
}





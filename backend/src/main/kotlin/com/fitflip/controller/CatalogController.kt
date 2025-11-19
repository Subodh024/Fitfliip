package com.fitflip.controller

import com.fitflip.dto.ClothingCatalogRequest
import com.fitflip.dto.ClothingCatalogResponse
import com.fitflip.dto.CatalogImportResponse
import com.fitflip.service.ClothingCatalogService
import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Pageable
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/catalog")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class CatalogController(
    private val clothingCatalogService: ClothingCatalogService
) {
    
    private val logger = LoggerFactory.getLogger(CatalogController::class.java)
    
    /**
     * Clothing Catalog Loop - Import endpoint
     * POST /api/catalog/import
     */
    @PostMapping("/import")
    fun importClothingItems(@Valid @RequestBody requests: List<ClothingCatalogRequest>): ResponseEntity<CatalogImportResponse> {
        logger.info("Clothing catalog import request received for ${requests.size} items")
        
        return try {
            val response = clothingCatalogService.importClothingItems(requests)
            ResponseEntity.ok(response)
        } catch (e: Exception) {
            logger.error("Catalog import failed: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                CatalogImportResponse(
                    importedCount = 0,
                    failedCount = requests.size,
                    message = "Import failed: ${e.message}"
                )
            )
        }
    }
    
    /**
     * Get paginated catalog items for frontend swipe deck
     * GET /api/catalog
     */
    @GetMapping
    fun getCatalogItems(
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "20") size: Int
    ): ResponseEntity<Page<ClothingCatalogResponse>> {
        logger.info("Get catalog items request - page: $page, size: $size")
        
        return try {
            val pageable: Pageable = PageRequest.of(page, size)
            val catalogItems = clothingCatalogService.getCatalogItems(pageable)
            ResponseEntity.ok(catalogItems)
        } catch (e: Exception) {
            logger.error("Failed to fetch catalog items: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Get catalog items by category
     * GET /api/catalog/category/{category}
     */
    @GetMapping("/category/{category}")
    fun getCatalogItemsByCategory(
        @PathVariable category: String,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "20") size: Int
    ): ResponseEntity<Page<ClothingCatalogResponse>> {
        logger.info("Get catalog items by category request - category: $category, page: $page, size: $size")
        
        return try {
            val pageable: Pageable = PageRequest.of(page, size)
            val catalogItems = clothingCatalogService.getCatalogItemsByCategory(category, pageable)
            ResponseEntity.ok(catalogItems)
        } catch (e: Exception) {
            logger.error("Failed to fetch catalog items by category: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Get catalog items by brand
     * GET /api/catalog/brand/{brandId}
     */
    @GetMapping("/brand/{brandId}")
    fun getCatalogItemsByBrand(
        @PathVariable brandId: Long,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "20") size: Int
    ): ResponseEntity<Page<ClothingCatalogResponse>> {
        logger.info("Get catalog items by brand request - brandId: $brandId, page: $page, size: $size")
        
        return try {
            val pageable: Pageable = PageRequest.of(page, size)
            val catalogItems = clothingCatalogService.getCatalogItemsByBrand(brandId, pageable)
            ResponseEntity.ok(catalogItems)
        } catch (e: Exception) {
            logger.error("Failed to fetch catalog items by brand: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Get specific clothing item
     * GET /api/catalog/{id}
     */
    @GetMapping("/{id}")
    fun getClothingItem(@PathVariable id: Long): ResponseEntity<ClothingCatalogResponse> {
        logger.info("Get clothing item request - id: $id")
        
        return try {
            val clothingItem = clothingCatalogService.getClothingItemById(id)
            if (clothingItem != null) {
                ResponseEntity.ok(clothingItem)
            } else {
                ResponseEntity.notFound().build()
            }
        } catch (e: Exception) {
            logger.error("Failed to fetch clothing item: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Update stock quantity
     * PUT /api/catalog/{id}/stock
     */
    @PutMapping("/{id}/stock")
    fun updateStockQuantity(
        @PathVariable id: Long,
        @RequestParam quantity: Int
    ): ResponseEntity<Map<String, Any>> {
        logger.info("Update stock quantity request - id: $id, quantity: $quantity")
        
        return try {
            val success = clothingCatalogService.updateStockQuantity(id, quantity)
            if (success) {
                ResponseEntity.ok(mapOf("success" to true, "message" to "Stock updated successfully"))
            } else {
                ResponseEntity.badRequest().body(mapOf("success" to false, "message" to "Failed to update stock"))
            }
        } catch (e: Exception) {
            logger.error("Failed to update stock: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf("success" to false, "message" to "Internal server error")
            )
        }
    }
}





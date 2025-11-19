package com.fitflip.service

import com.fitflip.entity.ClothingCatalog
import com.fitflip.repository.ClothingCatalogRepository
import org.slf4j.LoggerFactory
import org.springframework.boot.CommandLineRunner
import org.springframework.stereotype.Component
import java.math.BigDecimal

@Component
class CatalogSeeder(
    private val clothingCatalogRepository: ClothingCatalogRepository
) : CommandLineRunner {
    
    private val logger = LoggerFactory.getLogger(CatalogSeeder::class.java)
    
    override fun run(vararg args: String?) {
        logger.info("Starting catalog seeding...")
        
        // Check if catalog is already populated
        if (clothingCatalogRepository.count() > 0) {
            logger.info("Catalog already populated, skipping seeding")
            return
        }
        
        val sampleClothes = listOf(
            ClothingCatalog(
                brandId = 1L,
                name = "Classic Denim Jacket",
                description = "A timeless denim jacket perfect for any casual occasion. Made from premium cotton denim with a comfortable fit.",
                assetUrl = "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500&h=600&fit=crop",
                price = BigDecimal("79.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "100% Cotton Denim",
                stockQuantity = 50,
                category = "Jackets",
                color = "Blue"
            ),
            ClothingCatalog(
                brandId = 1L,
                name = "White Cotton T-Shirt",
                description = "Essential white t-shirt made from soft cotton. Perfect for layering or wearing on its own.",
                assetUrl = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=600&fit=crop",
                price = BigDecimal("24.99"),
                sizes = "[\"XS\", \"S\", \"M\", \"L\", \"XL\", \"XXL\"]",
                fabric = "100% Cotton",
                stockQuantity = 100,
                category = "T-Shirts",
                color = "White"
            ),
            ClothingCatalog(
                brandId = 2L,
                name = "Black Leather Jacket",
                description = "Premium black leather jacket with a sleek design. Perfect for adding edge to any outfit.",
                assetUrl = "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=600&fit=crop",
                price = BigDecimal("199.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Genuine Leather",
                stockQuantity = 25,
                category = "Jackets",
                color = "Black"
            ),
            ClothingCatalog(
                brandId = 2L,
                name = "Navy Blue Blazer",
                description = "Professional navy blue blazer perfect for business or formal occasions. Tailored fit with premium materials.",
                assetUrl = "https://images.unsplash.com/photo-1594938298605-cd64c190d55c?w=500&h=600&fit=crop",
                price = BigDecimal("149.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Wool Blend",
                stockQuantity = 30,
                category = "Blazers",
                color = "Navy"
            ),
            ClothingCatalog(
                brandId = 3L,
                name = "Red Flannel Shirt",
                description = "Cozy red flannel shirt perfect for casual wear. Soft and comfortable with a classic plaid pattern.",
                assetUrl = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&h=600&fit=crop",
                price = BigDecimal("59.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Cotton Flannel",
                stockQuantity = 40,
                category = "Shirts",
                color = "Red"
            ),
            ClothingCatalog(
                brandId = 3L,
                name = "Gray Hoodie",
                description = "Comfortable gray hoodie with a relaxed fit. Perfect for casual days and layering.",
                assetUrl = "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&h=600&fit=crop",
                price = BigDecimal("49.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Cotton Blend",
                stockQuantity = 60,
                category = "Hoodies",
                color = "Gray"
            ),
            ClothingCatalog(
                brandId = 4L,
                name = "Green Sweater",
                description = "Warm green sweater made from soft wool. Perfect for cooler weather and cozy days.",
                assetUrl = "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&h=600&fit=crop",
                price = BigDecimal("89.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Wool Blend",
                stockQuantity = 35,
                category = "Sweaters",
                color = "Green"
            ),
            ClothingCatalog(
                brandId = 4L,
                name = "Black Dress Shirt",
                description = "Elegant black dress shirt perfect for formal occasions. Crisp and professional.",
                assetUrl = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&h=600&fit=crop",
                price = BigDecimal("69.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Cotton",
                stockQuantity = 45,
                category = "Dress Shirts",
                color = "Black"
            ),
            ClothingCatalog(
                brandId = 5L,
                name = "Brown Cardigan",
                description = "Classic brown cardigan with button closure. Versatile piece for layering.",
                assetUrl = "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&h=600&fit=crop",
                price = BigDecimal("79.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Cotton Blend",
                stockQuantity = 30,
                category = "Cardigans",
                color = "Brown"
            ),
            ClothingCatalog(
                brandId = 5L,
                name = "Striped Polo Shirt",
                description = "Classic striped polo shirt in navy and white. Perfect for smart casual occasions.",
                assetUrl = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=600&fit=crop",
                price = BigDecimal("39.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Cotton Pique",
                stockQuantity = 55,
                category = "Polo Shirts",
                color = "Navy/White"
            ),
            ClothingCatalog(
                brandId = 6L,
                name = "Purple Sweatshirt",
                description = "Comfortable purple sweatshirt with a relaxed fit. Great for casual wear and lounging.",
                assetUrl = "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&h=600&fit=crop",
                price = BigDecimal("44.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Cotton Blend",
                stockQuantity = 40,
                category = "Sweatshirts",
                color = "Purple"
            ),
            ClothingCatalog(
                brandId = 6L,
                name = "Orange Windbreaker",
                description = "Lightweight orange windbreaker perfect for outdoor activities. Water-resistant and breathable.",
                assetUrl = "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500&h=600&fit=crop",
                price = BigDecimal("99.99"),
                sizes = "[\"S\", \"M\", \"L\", \"XL\"]",
                fabric = "Polyester",
                stockQuantity = 25,
                category = "Outerwear",
                color = "Orange"
            )
        )
        
        try {
            clothingCatalogRepository.saveAll(sampleClothes)
            logger.info("Successfully seeded ${sampleClothes.size} clothing items")
        } catch (e: Exception) {
            logger.error("Error seeding catalog: ${e.message}")
        }
    }
}

package com.fitflip.controller

import com.fitflip.dto.*
import com.fitflip.service.CartCheckoutService
import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class CartController(
    private val cartCheckoutService: CartCheckoutService
) {
    
    private val logger = LoggerFactory.getLogger(CartController::class.java)
    
    /**
     * Cart & Checkout Loop - Add to cart endpoint
     * POST /api/cart/add
     */
    @PostMapping("/cart/add")
    fun addToCart(@Valid @RequestBody request: AddToCartRequest): ResponseEntity<AddToCartResponse> {
        logger.info("Add to cart request - user: ${request.userId}, clothing: ${request.clothingId}, quantity: ${request.quantity}")
        
        return try {
            val response = cartCheckoutService.addToCart(request)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Add to cart failed: ${e.message}")
            ResponseEntity.badRequest().body(
                AddToCartResponse(
                    success = false,
                    message = e.message ?: "Failed to add item to cart",
                    cartItem = null
                )
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during add to cart: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                AddToCartResponse(
                    success = false,
                    message = "Internal server error",
                    cartItem = null
                )
            )
        }
    }
    
    /**
     * Get user's cart
     * GET /api/cart/{userId}
     */
    @GetMapping("/cart/{userId}")
    fun getCart(@PathVariable userId: Long): ResponseEntity<CartResponse> {
        logger.info("Get cart request for user: $userId")
        
        return try {
            val cart = cartCheckoutService.getCart(userId)
            ResponseEntity.ok(cart)
        } catch (e: Exception) {
            logger.error("Failed to fetch cart: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Update cart item quantity
     * PUT /api/cart/update
     */
    @PutMapping("/cart/update")
    fun updateCartItem(@Valid @RequestBody request: UpdateCartRequest): ResponseEntity<AddToCartResponse> {
        logger.info("Update cart item request - cartId: ${request.cartId}, quantity: ${request.quantity}")
        
        return try {
            val response = cartCheckoutService.updateCartItem(request)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Update cart item failed: ${e.message}")
            ResponseEntity.badRequest().body(
                AddToCartResponse(
                    success = false,
                    message = e.message ?: "Failed to update cart item",
                    cartItem = null
                )
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during cart update: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                AddToCartResponse(
                    success = false,
                    message = "Internal server error",
                    cartItem = null
                )
            )
        }
    }
    
    /**
     * Remove item from cart
     * DELETE /api/cart/{userId}/{clothingId}
     */
    @DeleteMapping("/cart/{userId}/{clothingId}")
    fun removeFromCart(
        @PathVariable userId: Long,
        @PathVariable clothingId: Long
    ): ResponseEntity<Map<String, Any>> {
        logger.info("Remove from cart request - user: $userId, clothing: $clothingId")
        
        return try {
            val success = cartCheckoutService.removeFromCart(userId, clothingId)
            ResponseEntity.ok(mapOf("success" to success, "message" to "Item removed from cart"))
        } catch (e: Exception) {
            logger.error("Failed to remove item from cart: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf("success" to false, "message" to "Failed to remove item from cart")
            )
        }
    }
    
    /**
     * Cart & Checkout Loop - Checkout endpoint
     * POST /api/checkout
     */
    @PostMapping("/checkout")
    fun checkout(@Valid @RequestBody request: CheckoutRequest): ResponseEntity<CheckoutResponse> {
        logger.info("Checkout request - user: ${request.userId}, payment method: ${request.paymentMethod}")
        
        return try {
            val response = cartCheckoutService.checkout(request)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Checkout failed: ${e.message}")
            ResponseEntity.badRequest().body(
                CheckoutResponse(
                    orderId = 0L,
                    paymentStatus = "FAILED",
                    message = e.message ?: "Checkout failed"
                )
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during checkout: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                CheckoutResponse(
                    orderId = 0L,
                    paymentStatus = "FAILED",
                    message = "Internal server error"
                )
            )
        }
    }
    
    /**
     * Get order history
     * GET /api/orders/{userId}
     */
    @GetMapping("/orders/{userId}")
    fun getOrderHistory(@PathVariable userId: Long): ResponseEntity<List<Any>> {
        logger.info("Get order history request for user: $userId")
        
        return try {
            val orders = cartCheckoutService.getOrderHistory(userId)
            ResponseEntity.ok(orders)
        } catch (e: Exception) {
            logger.error("Failed to fetch order history: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
}





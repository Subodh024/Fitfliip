package com.fitflip.service

import com.fitflip.dto.*
import com.fitflip.entity.Cart
import com.fitflip.entity.ClothingCatalog
import com.fitflip.entity.PurchaseOrder
import com.fitflip.entity.PaymentStatus
import com.fitflip.entity.ShippingStatus
import com.fitflip.repository.CartRepository
import com.fitflip.repository.ClothingCatalogRepository
import com.fitflip.repository.PurchaseOrderRepository
import com.fitflip.repository.UserProfileRepository
import com.fitflip.service.external.PaymentService
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.math.BigDecimal
import java.time.LocalDateTime

@Service
@Transactional
class CartCheckoutService(
    private val cartRepository: CartRepository,
    private val clothingCatalogRepository: ClothingCatalogRepository,
    private val purchaseOrderRepository: PurchaseOrderRepository,
    private val userProfileRepository: UserProfileRepository,
    private val paymentService: PaymentService
) {
    
    private val logger = LoggerFactory.getLogger(CartCheckoutService::class.java)
    
    /**
     * Cart & Checkout Loop - Add to Cart workflow
     * Trigger: /api/cart/add
     */
    fun addToCart(request: AddToCartRequest): AddToCartResponse {
        logger.info("Adding item to cart for user: ${request.userId}, clothing: ${request.clothingId}")
        
        // Validate user exists
        userProfileRepository.findById(request.userId)
            .orElseThrow { IllegalArgumentException("User not found with ID: ${request.userId}") }
        
        // Validate clothing item exists and is available
        val clothingItem = clothingCatalogRepository.findById(request.clothingId)
            .orElseThrow { IllegalArgumentException("Clothing item not found with ID: ${request.clothingId}") }
        
        if (clothingItem.stockQuantity < request.quantity) {
            throw IllegalArgumentException("Insufficient stock. Available: ${clothingItem.stockQuantity}, Requested: ${request.quantity}")
        }
        
        // Check if item already exists in cart
        val existingCartItem = cartRepository.findByUserIdAndClothingId(request.userId, request.clothingId)
        
        val cartItem = if (existingCartItem != null) {
            // Update existing cart item
            val updatedQuantity = existingCartItem.quantity + request.quantity
            if (clothingItem.stockQuantity < updatedQuantity) {
                throw IllegalArgumentException("Insufficient stock for updated quantity")
            }
            
            existingCartItem.copy(
                quantity = updatedQuantity,
                selectedSize = request.selectedSize ?: existingCartItem.selectedSize,
                updatedAt = LocalDateTime.now()
            )
        } else {
            // Create new cart item
            Cart(
                userId = request.userId,
                clothingId = request.clothingId,
                quantity = request.quantity,
                selectedSize = request.selectedSize
            )
        }
        
        val savedCartItem = cartRepository.save(cartItem)
        logger.info("Item added to cart successfully")
        
        val cartItemResponse = CartItemResponse(
            id = savedCartItem.id,
            userId = savedCartItem.userId,
            clothingId = savedCartItem.clothingId,
            clothingName = clothingItem.name,
            clothingImage = clothingItem.assetUrl,
            price = clothingItem.price,
            quantity = savedCartItem.quantity,
            selectedSize = savedCartItem.selectedSize,
            subtotal = clothingItem.price.multiply(BigDecimal(savedCartItem.quantity))
        )
        
        return AddToCartResponse(
            success = true,
            message = "Item added to cart successfully",
            cartItem = cartItemResponse
        )
    }
    
    fun getCart(userId: Long): CartResponse {
        logger.info("Fetching cart for user: $userId")
        
        val cartItems = cartRepository.findByUserId(userId)
        val clothingItems = clothingCatalogRepository.findAllById(cartItems.map { it.clothingId })
        
        val cartItemResponses = cartItems.map { cartItem ->
            val clothingItem = clothingItems.find { clothing -> clothing.id == cartItem.clothingId }!!
            CartItemResponse(
                id = cartItem.id,
                userId = cartItem.userId,
                clothingId = cartItem.clothingId,
                clothingName = clothingItem.name,
                clothingImage = clothingItem.assetUrl,
                price = clothingItem.price,
                quantity = cartItem.quantity,
                selectedSize = cartItem.selectedSize,
                subtotal = clothingItem.price.multiply(BigDecimal(cartItem.quantity))
            )
        }
        
        val subtotal = cartItemResponses.sumOf { it.subtotal }
        val shipping = if (subtotal > BigDecimal(50)) BigDecimal.ZERO else BigDecimal("5.99")
        val total = subtotal.add(shipping)
        
        return CartResponse(
            userId = userId,
            items = cartItemResponses,
            subtotal = subtotal,
            shipping = shipping,
            total = total
        )
    }
    
    fun updateCartItem(request: UpdateCartRequest): AddToCartResponse {
        logger.info("Updating cart item: ${request.cartId}")
        
        val cartItem = cartRepository.findById(request.cartId)
            .orElseThrow { IllegalArgumentException("Cart item not found with ID: ${request.cartId}") }
        
        val clothingItem = clothingCatalogRepository.findById(cartItem.clothingId)
            .orElseThrow { IllegalArgumentException("Clothing item not found") }
        
        if (clothingItem.stockQuantity < request.quantity) {
            throw IllegalArgumentException("Insufficient stock. Available: ${clothingItem.stockQuantity}, Requested: ${request.quantity}")
        }
        
        val updatedCartItem = cartItem.copy(
            quantity = request.quantity,
            updatedAt = LocalDateTime.now()
        )
        
        val savedCartItem = cartRepository.save(updatedCartItem)
        
        val cartItemResponse = CartItemResponse(
            id = savedCartItem.id,
            userId = savedCartItem.userId,
            clothingId = savedCartItem.clothingId,
            clothingName = clothingItem.name,
            clothingImage = clothingItem.assetUrl,
            price = clothingItem.price,
            quantity = savedCartItem.quantity,
            selectedSize = savedCartItem.selectedSize,
            subtotal = clothingItem.price.multiply(BigDecimal(savedCartItem.quantity))
        )
        
        return AddToCartResponse(
            success = true,
            message = "Cart item updated successfully",
            cartItem = cartItemResponse
        )
    }
    
    fun removeFromCart(userId: Long, clothingId: Long): Boolean {
        logger.info("Removing item from cart for user: $userId, clothing: $clothingId")
        
        cartRepository.deleteByUserIdAndClothingId(userId, clothingId)
        return true
    }
    
    /**
     * Cart & Checkout Loop - Checkout workflow
     * Trigger: /api/checkout
     */
    fun checkout(request: CheckoutRequest): CheckoutResponse {
        logger.info("Processing checkout for user: ${request.userId}")
        
        // Validate user exists
        userProfileRepository.findById(request.userId)
            .orElseThrow { IllegalArgumentException("User not found with ID: ${request.userId}") }
        
        // Get cart items
        val cartItems = cartRepository.findByUserId(request.userId)
        if (cartItems.isEmpty()) {
            throw IllegalArgumentException("Cart is empty")
        }
        
        // Verify stock and calculate total
        val clothingItems = clothingCatalogRepository.findAllById(cartItems.map { it.clothingId })
        var totalAmount = BigDecimal.ZERO
        
        cartItems.forEach { cartItem ->
            val clothingItem = clothingItems.find { clothing -> clothing.id == cartItem.clothingId }
                ?: throw IllegalArgumentException("Clothing item not found: ${cartItem.clothingId}")
            
            if (clothingItem.stockQuantity < cartItem.quantity) {
                throw IllegalArgumentException("Insufficient stock for item: ${clothingItem.name}")
            }
            
            totalAmount = totalAmount.add(clothingItem.price.multiply(BigDecimal(cartItem.quantity)))
        }
        
        // Add shipping
        val shipping = if (totalAmount > BigDecimal(50)) BigDecimal.ZERO else BigDecimal("5.99")
        totalAmount = totalAmount.add(shipping)
        
        // Process payment
        val paymentResponse = paymentService.processPayment(request, totalAmount).block()
            ?: throw RuntimeException("Payment processing failed")
        
        if (paymentResponse.paymentStatus == "COMPLETED" || paymentResponse.paymentStatus == "PENDING") {
            // Create purchase orders
            cartItems.forEach { cartItem ->
                val clothingItem = clothingItems.find { clothing -> clothing.id == cartItem.clothingId }!!
                
                val purchaseOrder = PurchaseOrder(
                    userId = request.userId,
                    clothingId = cartItem.clothingId,
                    quantity = cartItem.quantity,
                    selectedSize = cartItem.selectedSize,
                    totalAmount = clothingItem.price.multiply(BigDecimal(cartItem.quantity)),
                    paymentStatus = if (paymentResponse.paymentStatus == "COMPLETED") PaymentStatus.COMPLETED else PaymentStatus.PENDING,
                    shippingStatus = ShippingStatus.PENDING,
                    paymentId = paymentResponse.orderId.toString(),
                    shippingAddress = request.shippingAddress
                )
                
                purchaseOrderRepository.save(purchaseOrder)
                
                // Update inventory
                val updatedStock = clothingItem.stockQuantity - cartItem.quantity
                clothingCatalogRepository.save(
                    clothingItem.copy(
                        stockQuantity = updatedStock,
                        updatedAt = LocalDateTime.now()
                    )
                )
            }
            
            // Clear cart
            cartRepository.deleteAll(cartItems)
            
            logger.info("Checkout completed successfully for user: ${request.userId}")
            
            return CheckoutResponse(
                orderId = paymentResponse.orderId,
                paymentStatus = paymentResponse.paymentStatus,
                paymentUrl = paymentResponse.paymentUrl,
                message = "Checkout completed successfully"
            )
        } else {
            throw RuntimeException("Payment failed: ${paymentResponse.message}")
        }
    }
    
    fun getOrderHistory(userId: Long): List<PurchaseOrder> {
        return purchaseOrderRepository.findByUserIdOrderByCreatedAtDesc(userId)
    }
}


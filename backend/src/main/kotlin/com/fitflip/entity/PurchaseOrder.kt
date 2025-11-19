package com.fitflip.entity

import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDateTime

@Entity
@Table(name = "purchase_order")
data class PurchaseOrder(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,
    
    @Column(name = "user_id", nullable = false)
    val userId: Long,
    
    @Column(name = "clothing_id", nullable = false)
    val clothingId: Long,
    
    @Column(nullable = false)
    val quantity: Int,
    
    @Column(name = "selected_size")
    val selectedSize: String? = null,
    
    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    val totalAmount: BigDecimal,
    
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false)
    val paymentStatus: PaymentStatus = PaymentStatus.PENDING,
    
    @Enumerated(EnumType.STRING)
    @Column(name = "shipping_status", nullable = false)
    val shippingStatus: ShippingStatus = ShippingStatus.PENDING,
    
    @Column(name = "payment_id")
    val paymentId: String? = null, // External payment gateway ID
    
    @Column(name = "shipping_address", columnDefinition = "TEXT")
    val shippingAddress: String? = null, // JSON string
    
    @Column(name = "created_at", nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),
    
    @Column(name = "updated_at")
    val updatedAt: LocalDateTime? = null
) {
    // Default constructor for JPA
    constructor() : this(
        id = 0,
        userId = 0,
        clothingId = 0,
        quantity = 0,
        selectedSize = null,
        totalAmount = BigDecimal.ZERO,
        paymentStatus = PaymentStatus.PENDING,
        shippingStatus = ShippingStatus.PENDING,
        paymentId = null,
        shippingAddress = null,
        createdAt = LocalDateTime.now(),
        updatedAt = null
    )
}

enum class PaymentStatus {
    PENDING, COMPLETED, FAILED, REFUNDED
}

enum class ShippingStatus {
    PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED
}






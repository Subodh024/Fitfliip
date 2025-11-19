package com.fitflip.repository

import com.fitflip.entity.PurchaseOrder
import com.fitflip.entity.PaymentStatus
import com.fitflip.entity.ShippingStatus
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface PurchaseOrderRepository : JpaRepository<PurchaseOrder, Long> {
    fun findByUserIdOrderByCreatedAtDesc(userId: Long): List<PurchaseOrder>
    
    fun findByPaymentId(paymentId: String): PurchaseOrder?
    
    @Query("SELECT p FROM PurchaseOrder p WHERE p.userId = :userId AND p.paymentStatus = :status")
    fun findByUserIdAndPaymentStatus(@Param("userId") userId: Long, @Param("status") status: PaymentStatus): List<PurchaseOrder>
    
    @Query("SELECT p FROM PurchaseOrder p WHERE p.userId = :userId AND p.shippingStatus = :status")
    fun findByUserIdAndShippingStatus(@Param("userId") userId: Long, @Param("status") status: ShippingStatus): List<PurchaseOrder>
}





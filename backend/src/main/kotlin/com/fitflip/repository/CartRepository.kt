package com.fitflip.repository

import com.fitflip.entity.Cart
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface CartRepository : JpaRepository<Cart, Long> {
    fun findByUserId(userId: Long): List<Cart>
    
    fun findByUserIdAndClothingId(userId: Long, clothingId: Long): Cart?
    
    @Query("SELECT c FROM Cart c WHERE c.userId = :userId")
    fun findCartItemsByUserId(@Param("userId") userId: Long): List<Cart>
    
    fun deleteByUserIdAndClothingId(userId: Long, clothingId: Long)
}





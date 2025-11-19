package com.fitflip.repository

import com.fitflip.entity.SwipeAction
import com.fitflip.entity.SwipeHistory
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface SwipeHistoryRepository : JpaRepository<SwipeHistory, Long> {
    fun findByUserIdOrderByTimestampDesc(userId: Long): List<SwipeHistory>
    
    @Query("SELECT s FROM SwipeHistory s WHERE s.userId = :userId AND s.action = :action")
    fun findByUserIdAndAction(@Param("userId") userId: Long, @Param("action") action: SwipeAction): List<SwipeHistory>
    
    @Query("SELECT s.clothingId FROM SwipeHistory s WHERE s.userId = :userId AND s.action = :action")
    fun findLikedClothingIds(@Param("userId") userId: Long, @Param("action") action: SwipeAction): List<Long>
    
    @Query("SELECT s.clothingId FROM SwipeHistory s WHERE s.userId = :userId AND s.action = :action")
    fun findDislikedClothingIds(@Param("userId") userId: Long, @Param("action") action: SwipeAction): List<Long>
    
    fun existsByUserIdAndClothingId(userId: Long, clothingId: Long): Boolean
    
    fun findByUserIdAndClothingId(userId: Long, clothingId: Long): SwipeHistory?
}





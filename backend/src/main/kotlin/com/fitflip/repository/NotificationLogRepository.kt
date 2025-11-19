package com.fitflip.repository

import com.fitflip.entity.NotificationLog
import com.fitflip.entity.NotificationStatus
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface NotificationLogRepository : JpaRepository<NotificationLog, Long> {
    fun findByUserIdOrderByCreatedAtDesc(userId: Long): List<NotificationLog>
    
    @Query("SELECT n FROM NotificationLog n WHERE n.status = :status")
    fun findByStatus(@Param("status") status: NotificationStatus): List<NotificationLog>
    
    @Query("SELECT n FROM NotificationLog n WHERE n.userId = :userId AND n.status = :status")
    fun findByUserIdAndStatus(@Param("userId") userId: Long, @Param("status") status: NotificationStatus): List<NotificationLog>
}





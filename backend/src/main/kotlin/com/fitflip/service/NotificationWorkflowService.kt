package com.fitflip.service

import com.fitflip.dto.NotificationRequest
import com.fitflip.dto.NotificationResponse
import com.fitflip.entity.NotificationLog
import com.fitflip.entity.NotificationStatus
import com.fitflip.entity.NotificationType
import com.fitflip.entity.NotificationChannel
import com.fitflip.repository.NotificationLogRepository
import com.fitflip.repository.UserProfileRepository
import com.fitflip.repository.ClothingCatalogRepository
import com.fitflip.repository.SwipeHistoryRepository
import com.fitflip.service.external.NotificationService
import org.slf4j.LoggerFactory
import org.springframework.scheduling.annotation.Async
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
@Transactional
class NotificationWorkflowService(
    private val notificationLogRepository: NotificationLogRepository,
    private val userProfileRepository: UserProfileRepository,
    private val clothingCatalogRepository: ClothingCatalogRepository,
    private val swipeHistoryRepository: SwipeHistoryRepository,
    private val notificationService: NotificationService
) {
    
    private val logger = LoggerFactory.getLogger(NotificationWorkflowService::class.java)
    
    /**
     * Notification Loop - Main workflow
     * Trigger: New items uploaded or liked item back in stock
     */
    fun sendNotification(request: NotificationRequest): NotificationResponse {
        logger.info("Sending notification to user: ${request.userId}")
        
        // Validate user exists
        userProfileRepository.findById(request.userId)
            .orElseThrow { IllegalArgumentException("User not found with ID: ${request.userId}") }
        
        // Create notification log
        val notificationLog = NotificationLog(
            userId = request.userId,
            notificationType = request.notificationType,
            title = request.title,
            message = request.message,
            channel = request.channel,
            status = NotificationStatus.PENDING
        )
        
        val savedNotification = notificationLogRepository.save(notificationLog)
        
        // Send notification asynchronously
        sendNotificationAsync(savedNotification)
        
        return NotificationResponse(
            notificationId = savedNotification.id,
            status = "PENDING",
            message = "Notification queued for delivery"
        )
    }
    
    @Async
    fun sendNotificationAsync(notificationLog: NotificationLog) {
        try {
            logger.info("Processing notification: ${notificationLog.id}")
            
            val externalId = notificationService.sendNotification(notificationLog).block()
            
            // Update notification status
            val updatedNotification = notificationLog.copy(
                status = NotificationStatus.SENT,
                externalId = externalId,
                sentAt = LocalDateTime.now()
            )
            
            notificationLogRepository.save(updatedNotification)
            logger.info("Notification sent successfully: ${notificationLog.id}")
            
        } catch (e: Exception) {
            logger.error("Failed to send notification: ${notificationLog.id}, error: ${e.message}")
            
            // Update notification status to failed
            val failedNotification = notificationLog.copy(
                status = NotificationStatus.FAILED
            )
            
            notificationLogRepository.save(failedNotification)
        }
    }
    
    /**
     * Trigger notifications for new items based on user preferences
     */
    fun notifyNewItems(clothingItemId: Long) {
        logger.info("Triggering new item notifications for clothing: $clothingItemId")
        
        val clothingItem = clothingCatalogRepository.findById(clothingItemId)
            .orElseThrow { IllegalArgumentException("Clothing item not found: $clothingItemId") }
        
        // Get users who might be interested in this item
        val interestedUsers = findInterestedUsers(clothingItem)
        
        interestedUsers.forEach { userId ->
            val request = NotificationRequest(
                userId = userId,
                notificationType = NotificationType.NEW_ITEM,
                title = "New Item Available!",
                message = "Check out the new ${clothingItem.name} - it might be perfect for you!",
                channel = NotificationChannel.PUSH
            )
            
            sendNotification(request)
        }
    }
    
    /**
     * Trigger notifications for items back in stock
     */
    fun notifyBackInStock(clothingItemId: Long) {
        logger.info("Triggering back in stock notifications for clothing: $clothingItemId")
        
        val clothingItem = clothingCatalogRepository.findById(clothingItemId)
            .orElseThrow { IllegalArgumentException("Clothing item not found: $clothingItemId") }
        
        // Get users who liked this item but it was out of stock
        val likedUsers = swipeHistoryRepository.findByUserIdAndAction(
            clothingItemId, 
            com.fitflip.entity.SwipeAction.LIKE
        ).map { it.userId }.distinct()
        
        likedUsers.forEach { userId ->
            val request = NotificationRequest(
                userId = userId,
                notificationType = NotificationType.BACK_IN_STOCK,
                title = "Item Back in Stock!",
                message = "Great news! ${clothingItem.name} is back in stock and available for purchase.",
                channel = NotificationChannel.PUSH
            )
            
            sendNotification(request)
        }
    }
    
    /**
     * Send order update notifications
     */
    fun notifyOrderUpdate(userId: Long, orderId: Long, status: String) {
        logger.info("Sending order update notification for user: $userId, order: $orderId")
        
        val request = NotificationRequest(
            userId = userId,
            notificationType = NotificationType.ORDER_UPDATE,
            title = "Order Update",
            message = "Your order #$orderId status has been updated to: $status",
            channel = NotificationChannel.EMAIL
        )
        
        sendNotification(request)
    }
    
    /**
     * Send recommendation notifications
     */
    fun notifyRecommendations(userId: Long, itemCount: Int) {
        logger.info("Sending recommendation notification for user: $userId")
        
        val request = NotificationRequest(
            userId = userId,
            notificationType = NotificationType.RECOMMENDATION,
            title = "New Recommendations",
            message = "We found $itemCount new items you might love! Check them out now.",
            channel = NotificationChannel.PUSH
        )
        
        sendNotification(request)
    }
    
    private fun findInterestedUsers(clothingItem: com.fitflip.entity.ClothingCatalog): List<Long> {
        // Simple algorithm to find interested users based on:
        // 1. Users who liked similar items (same category/brand)
        // 2. Users who haven't seen this item yet
        
        val similarItems = if (clothingItem.category != null) {
            clothingCatalogRepository.findByCategory(clothingItem.category, org.springframework.data.domain.PageRequest.of(0, 10))
                .content.filter { it.id != clothingItem.id }
        } else {
            emptyList()
        }
        
        val interestedUserIds = mutableSetOf<Long>()
        
        similarItems.forEach { similarItem ->
            val usersWhoLiked = swipeHistoryRepository.findByUserIdAndAction(
                similarItem.id,
                com.fitflip.entity.SwipeAction.LIKE
            ).map { it.userId }
            
            interestedUserIds.addAll(usersWhoLiked)
        }
        
        // Filter out users who already swiped on this item
        val usersWhoSwiped = swipeHistoryRepository.findByUserIdAndAction(
            clothingItem.id,
            com.fitflip.entity.SwipeAction.LIKE
        ).map { it.userId } + swipeHistoryRepository.findByUserIdAndAction(
            clothingItem.id,
            com.fitflip.entity.SwipeAction.DISLIKE
        ).map { it.userId }
        
        return interestedUserIds.filter { !usersWhoSwiped.contains(it) }.take(50) // Limit to 50 users
    }
    
    fun getNotificationHistory(userId: Long): List<NotificationLog> {
        return notificationLogRepository.findByUserIdOrderByCreatedAtDesc(userId)
    }
    
    fun getPendingNotifications(): List<NotificationLog> {
        return notificationLogRepository.findByStatus(NotificationStatus.PENDING)
    }
}


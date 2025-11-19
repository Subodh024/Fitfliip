package com.fitflip.controller

import com.fitflip.dto.NotificationRequest
import com.fitflip.dto.NotificationResponse
import com.fitflip.service.NotificationWorkflowService
import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class NotificationController(
    private val notificationWorkflowService: NotificationWorkflowService
) {
    
    private val logger = LoggerFactory.getLogger(NotificationController::class.java)
    
    /**
     * Notification Loop - Send notification endpoint
     * POST /api/notification/send
     */
    @PostMapping("/notification/send")
    fun sendNotification(@Valid @RequestBody request: NotificationRequest): ResponseEntity<NotificationResponse> {
        logger.info("Send notification request - user: ${request.userId}, type: ${request.notificationType}, channel: ${request.channel}")
        
        return try {
            val response = notificationWorkflowService.sendNotification(request)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Send notification failed: ${e.message}")
            ResponseEntity.badRequest().body(
                NotificationResponse(
                    notificationId = 0L,
                    status = "FAILED",
                    message = e.message ?: "Failed to send notification"
                )
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during notification sending: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                NotificationResponse(
                    notificationId = 0L,
                    status = "FAILED",
                    message = "Internal server error"
                )
            )
        }
    }
    
    /**
     * Trigger new item notifications
     * POST /api/notification/new-item/{clothingId}
     */
    @PostMapping("/notification/new-item/{clothingId}")
    fun notifyNewItems(@PathVariable clothingId: Long): ResponseEntity<Map<String, Any>> {
        logger.info("Trigger new item notifications for clothing: $clothingId")
        
        return try {
            notificationWorkflowService.notifyNewItems(clothingId)
            ResponseEntity.ok(mapOf<String, Any>("success" to true, "message" to "New item notifications triggered"))
        } catch (e: IllegalArgumentException) {
            logger.error("New item notification failed: ${e.message}")
            ResponseEntity.badRequest().body(
                mapOf<String, Any>("success" to false, "message" to (e.message ?: "Failed to trigger notifications"))
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during new item notification: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf<String, Any>("success" to false, "message" to "Internal server error")
            )
        }
    }
    
    /**
     * Trigger back in stock notifications
     * POST /api/notification/back-in-stock/{clothingId}
     */
    @PostMapping("/notification/back-in-stock/{clothingId}")
    fun notifyBackInStock(@PathVariable clothingId: Long): ResponseEntity<Map<String, Any>> {
        logger.info("Trigger back in stock notifications for clothing: $clothingId")
        
        return try {
            notificationWorkflowService.notifyBackInStock(clothingId)
            ResponseEntity.ok(mapOf<String, Any>("success" to true, "message" to "Back in stock notifications triggered"))
        } catch (e: IllegalArgumentException) {
            logger.error("Back in stock notification failed: ${e.message}")
            ResponseEntity.badRequest().body(
                mapOf<String, Any>("success" to false, "message" to (e.message ?: "Failed to trigger notifications"))
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during back in stock notification: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf<String, Any>("success" to false, "message" to "Internal server error")
            )
        }
    }
    
    /**
     * Send order update notification
     * POST /api/notification/order-update
     */
    @PostMapping("/notification/order-update")
    fun notifyOrderUpdate(
        @RequestParam userId: Long,
        @RequestParam orderId: Long,
        @RequestParam status: String
    ): ResponseEntity<Map<String, Any>> {
        logger.info("Send order update notification - user: $userId, order: $orderId, status: $status")
        
        return try {
            notificationWorkflowService.notifyOrderUpdate(userId, orderId, status)
            ResponseEntity.ok(mapOf("success" to true, "message" to "Order update notification sent"))
        } catch (e: Exception) {
            logger.error("Order update notification failed: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf("success" to false, "message" to "Failed to send order update notification")
            )
        }
    }
    
    /**
     * Send recommendation notification
     * POST /api/notification/recommendations
     */
    @PostMapping("/notification/recommendations")
    fun notifyRecommendations(
        @RequestParam userId: Long,
        @RequestParam itemCount: Int
    ): ResponseEntity<Map<String, Any>> {
        logger.info("Send recommendation notification - user: $userId, itemCount: $itemCount")
        
        return try {
            notificationWorkflowService.notifyRecommendations(userId, itemCount)
            ResponseEntity.ok(mapOf("success" to true, "message" to "Recommendation notification sent"))
        } catch (e: Exception) {
            logger.error("Recommendation notification failed: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                mapOf("success" to false, "message" to "Failed to send recommendation notification")
            )
        }
    }
    
    /**
     * Get notification history for user
     * GET /api/notification/history/{userId}
     */
    @GetMapping("/notification/history/{userId}")
    fun getNotificationHistory(@PathVariable userId: Long): ResponseEntity<List<Any>> {
        logger.info("Get notification history request for user: $userId")
        
        return try {
            val notifications = notificationWorkflowService.getNotificationHistory(userId)
            ResponseEntity.ok(notifications)
        } catch (e: Exception) {
            logger.error("Failed to fetch notification history: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
    
    /**
     * Get pending notifications (admin endpoint)
     * GET /api/notification/pending
     */
    @GetMapping("/notification/pending")
    fun getPendingNotifications(): ResponseEntity<List<Any>> {
        logger.info("Get pending notifications request")
        
        return try {
            val pendingNotifications = notificationWorkflowService.getPendingNotifications()
            ResponseEntity.ok(pendingNotifications)
        } catch (e: Exception) {
            logger.error("Failed to fetch pending notifications: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
}


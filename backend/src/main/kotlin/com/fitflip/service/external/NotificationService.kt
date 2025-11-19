package com.fitflip.service.external

import com.fitflip.entity.NotificationChannel
import com.fitflip.entity.NotificationLog
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.beans.factory.annotation.Value
import org.springframework.mail.SimpleMailMessage
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.stereotype.Service
import reactor.core.publisher.Mono
import java.time.Duration

@Service
class NotificationService(
    private val mailSender: JavaMailSender
) {
    
    @Value("\${notification.fcm.server-key:your-fcm-server-key}")
    private lateinit var fcmServerKey: String
    
    @Value("\${notification.sendgrid.api-key:your-sendgrid-key}")
    private lateinit var sendgridApiKey: String
    
    @Value("\${notification.from-email:noreply@fitflip.com}")
    private lateinit var fromEmail: String
    
    private val logger = LoggerFactory.getLogger(NotificationService::class.java)
    
    fun sendNotification(notificationLog: NotificationLog): Mono<String> {
        logger.info("Sending notification via ${notificationLog.channel} to user: ${notificationLog.userId}")
        
        return when (notificationLog.channel) {
            NotificationChannel.PUSH -> sendPushNotification(notificationLog)
            NotificationChannel.EMAIL -> sendEmailNotification(notificationLog)
            NotificationChannel.SMS -> sendSmsNotification(notificationLog)
        }
    }
    
    private fun sendPushNotification(notificationLog: NotificationLog): Mono<String> {
        logger.info("Sending push notification via FCM")
        
        // Simulate FCM push notification
        return Mono.delay(Duration.ofSeconds(1))
            .then(
                Mono.just("fcm_message_${System.currentTimeMillis()}")
            )
        
        // Real implementation would look like this:
        /*
        return try {
            val message = Message.builder()
                .setToken(userFcmToken) // You'd need to store user FCM tokens
                .setNotification(
                    Notification.builder()
                        .setTitle(notificationLog.title)
                        .setBody(notificationLog.message)
                        .build()
                )
                .build()
            
            val response = FirebaseMessaging.getInstance().send(message)
            Mono.just(response)
        } catch (e: Exception) {
            logger.error("Failed to send FCM notification: ${e.message}")
            Mono.error(e)
        }
        */
    }
    
    private fun sendEmailNotification(notificationLog: NotificationLog): Mono<String> {
        logger.info("Sending email notification")
        
        return try {
            val message = SimpleMailMessage()
            message.setTo("user@example.com") // You'd get this from user profile
            message.setFrom(fromEmail)
            message.setSubject(notificationLog.title)
            message.setText(notificationLog.message)
            
            mailSender.send(message)
            
            Mono.just("email_sent_${System.currentTimeMillis()}")
        } catch (e: Exception) {
            logger.error("Failed to send email notification: ${e.message}")
            Mono.error(e)
        }
    }
    
    private fun sendSmsNotification(notificationLog: NotificationLog): Mono<String> {
        logger.info("Sending SMS notification")
        
        // Simulate SMS sending
        return Mono.delay(Duration.ofSeconds(1))
            .then(
                Mono.just("sms_sent_${System.currentTimeMillis()}")
            )
        
        // Real implementation would use Twilio or similar service:
        /*
        return try {
            val message = Message.creator(
                PhoneNumber("+1234567890"), // User's phone number
                PhoneNumber("+1234567890"), // Your Twilio number
                notificationLog.message
            ).create()
            
            Mono.just(message.sid)
        } catch (e: Exception) {
            logger.error("Failed to send SMS notification: ${e.message}")
            Mono.error(e)
        }
        */
    }
}





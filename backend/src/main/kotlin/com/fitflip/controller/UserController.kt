package com.fitflip.controller

import com.fitflip.dto.*
import com.fitflip.service.UserManagementService
import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class UserController(
    private val userManagementService: UserManagementService
) {
    
    private val logger = LoggerFactory.getLogger(UserController::class.java)
    
    /**
     * User Management & Avatar Loop - Registration endpoint
     * POST /api/register
     */
    @PostMapping("/register")
    fun registerUser(@Valid @RequestBody request: UserRegistrationRequest): ResponseEntity<UserRegistrationResponse> {
        logger.info("User registration request received for email: ${request.email}")
        
        return try {
            val response = userManagementService.registerUser(request)
            ResponseEntity.ok(response)
        } catch (e: IllegalArgumentException) {
            logger.error("Registration failed: ${e.message}")
            ResponseEntity.badRequest().body(
                UserRegistrationResponse(
                    userId = 0L,
                    avatarUrl = null,
                    message = e.message ?: "Registration failed"
                )
            )
        } catch (e: Exception) {
            logger.error("Unexpected error during registration: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                UserRegistrationResponse(
                    userId = 0L,
                    avatarUrl = null,
                    message = "Internal server error"
                )
            )
        }
    }
    
    
    /**
     * Get user profile
     * GET /api/user/{userId}
     */
    @GetMapping("/user/{userId}")
    fun getUserProfile(@PathVariable userId: Long): ResponseEntity<Any> {
        logger.info("Get user profile request for user: $userId")
        
        return try {
            val userProfile = userManagementService.getUserProfile(userId)
            ResponseEntity.ok(userProfile)
        } catch (e: IllegalArgumentException) {
            logger.error("User not found: ${e.message}")
            ResponseEntity.notFound().build()
        } catch (e: Exception) {
            logger.error("Unexpected error: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
}





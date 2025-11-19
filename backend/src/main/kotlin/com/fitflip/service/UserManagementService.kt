package com.fitflip.service

import com.fitflip.dto.UserRegistrationRequest
import com.fitflip.dto.UserRegistrationResponse
import com.fitflip.entity.UserProfile
import com.fitflip.repository.UserProfileRepository
import org.slf4j.LoggerFactory
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.multipart.MultipartFile
import java.time.LocalDateTime

@Service
@Transactional
class UserManagementService(
    private val userProfileRepository: UserProfileRepository,
    private val passwordEncoder: PasswordEncoder
) {
    
    private val logger = LoggerFactory.getLogger(UserManagementService::class.java)
    
    /**
     * User Management & Avatar Loop - Main workflow
     * Trigger: /api/register when user signs up with photos
     */
    fun registerUser(request: UserRegistrationRequest): UserRegistrationResponse {
        logger.info("Starting user registration workflow for email: ${request.email}")
        
        // Check if user already exists
        if (userProfileRepository.existsByEmail(request.email)) {
            throw IllegalArgumentException("User with email ${request.email} already exists")
        }
        
        // Create user profile
        val userProfile = UserProfile(
            email = request.email,
            name = request.name,
            password = passwordEncoder.encode(request.password)
        )
        
        val savedUser = userProfileRepository.save(userProfile)
        logger.info("User profile created with ID: ${savedUser.id}")
        
        return UserRegistrationResponse(
            userId = savedUser.id,
            avatarUrl = null,
            message = "User registered successfully. You can now use the virtual try-on feature with your own images."
        )
    }
    
    
    fun getUserProfile(userId: Long): UserProfile {
        return userProfileRepository.findById(userId)
            .orElseThrow { IllegalArgumentException("User not found with ID: $userId") }
    }
    
    fun getUserByEmail(email: String): UserProfile? {
        return userProfileRepository.findByEmail(email).orElse(null)
    }
}





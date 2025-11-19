package com.fitflip.controller

import com.fitflip.dto.JwtAuthResponse
import com.fitflip.dto.LoginRequest
import com.fitflip.dto.UserRegistrationRequest
import com.fitflip.dto.UserRegistrationResponse
import com.fitflip.security.JwtTokenProvider
import com.fitflip.service.UserManagementService
import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173"])
class AuthenticationController(
    private val authenticationManager: AuthenticationManager,
    private val jwtTokenProvider: JwtTokenProvider,
    private val userManagementService: UserManagementService
) {
    
    private val logger = LoggerFactory.getLogger(AuthenticationController::class.java)
    
    @PostMapping("/login")
    fun authenticateUser(@Valid @RequestBody loginRequest: LoginRequest): ResponseEntity<JwtAuthResponse> {
        logger.info("Login request received for email: ${loginRequest.email}")
        
        try {
            val authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken(
                    loginRequest.email,
                    loginRequest.password
                )
            )
            
            SecurityContextHolder.getContext().authentication = authentication
            val jwt = jwtTokenProvider.generateToken(authentication)
            
            val user = userManagementService.getUserByEmail(loginRequest.email)
                ?: return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
            
            return ResponseEntity.ok(
                JwtAuthResponse(
                    token = jwt,
                    userId = user.id,
                    email = user.email,
                    name = user.name,
                    photoUrl = user.photoUrl
                )
            )
        } catch (e: Exception) {
            logger.error("Authentication failed: ${e.message}")
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build()
        }
    }
    
    @PostMapping("/register")
    fun registerUser(@Valid @RequestBody request: UserRegistrationRequest): ResponseEntity<JwtAuthResponse> {
        logger.info("Registration request received for email: ${request.email}")
        
        return try {
            val registrationResponse = userManagementService.registerUser(request)
            
            // Authenticate the user after successful registration
            val authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken(
                    request.email,
                    request.password
                )
            )
            
            SecurityContextHolder.getContext().authentication = authentication
            val jwt = jwtTokenProvider.generateToken(authentication)
            
            val user = userManagementService.getUserByEmail(request.email)
                ?: return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
            
            ResponseEntity.ok(
                JwtAuthResponse(
                    token = jwt,
                    userId = user.id,
                    email = user.email,
                    name = user.name,
                    photoUrl = user.photoUrl
                )
            )
        } catch (e: IllegalArgumentException) {
            logger.error("Registration failed: ${e.message}")
            ResponseEntity.badRequest().build()
        } catch (e: Exception) {
            logger.error("Unexpected error during registration: ${e.message}")
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build()
        }
    }
}
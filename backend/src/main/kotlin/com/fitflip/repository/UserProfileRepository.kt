package com.fitflip.repository

import com.fitflip.entity.UserProfile
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import java.util.*

@Repository
interface UserProfileRepository : JpaRepository<UserProfile, Long> {
    fun findByEmail(email: String): Optional<UserProfile>
    fun findByEmailAndIsActive(email: String, isActive: Boolean): Optional<UserProfile>
    fun existsByEmail(email: String): Boolean
}
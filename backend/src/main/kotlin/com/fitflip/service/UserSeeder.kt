package com.fitflip.service

import com.fitflip.entity.UserProfile
import com.fitflip.repository.UserProfileRepository
import org.springframework.boot.CommandLineRunner
import org.springframework.stereotype.Component

@Component
class UserSeeder(
    private val userProfileRepository: UserProfileRepository
) : CommandLineRunner {

    override fun run(vararg args: String?) {
        if (userProfileRepository.count() == 0L) {
            seedUsers()
        }
    }

    private fun seedUsers() {
        val users = listOf(
            UserProfile(
                name = "John Doe",
                email = "john@example.com",
                password = "password123",
                photoUrl = null
            ),
            UserProfile(
                name = "Jane Smith",
                email = "jane@example.com",
                password = "password123",
                photoUrl = null
            ),
            UserProfile(
                name = "Test User",
                email = "test@example.com",
                password = "password123",
                photoUrl = null
            )
        )
        
        userProfileRepository.saveAll(users)
        println("Seeded ${users.size} users")
    }
}

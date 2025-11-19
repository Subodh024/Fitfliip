package com.fitflip.repository

import com.fitflip.entity.Brand
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface BrandRepository : JpaRepository<Brand, Long> {
    fun findByIsActive(isActive: Boolean): List<Brand>
}


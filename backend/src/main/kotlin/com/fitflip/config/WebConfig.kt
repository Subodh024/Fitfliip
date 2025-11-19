package com.fitflip.config

import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.client.RestTemplate
import org.springframework.web.servlet.config.annotation.CorsRegistry
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer

@Configuration
class WebConfig(
    @Value("\${app.upload.dir:./uploads}") private val uploadDir: String,
    @Value("\${storage.localPath:./storage}") private val storagePath: String
) : WebMvcConfigurer {
    
    override fun addCorsMappings(registry: CorsRegistry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:5173")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true)
    }
    
    override fun addResourceHandlers(registry: ResourceHandlerRegistry) {
        // Serve uploaded images
        registry.addResourceHandler("/uploads/**")
            .addResourceLocations("file:$uploadDir/")
        
        // Serve storage images (for photo uploads)
        registry.addResourceHandler("/storage/**")
            .addResourceLocations("file:$storagePath/")
        
        // Serve user photos
        registry.addResourceHandler("/users/**")
            .addResourceLocations("file:$storagePath/users/")

        // Serve clothing images
        registry.addResourceHandler("/clothing/**")
            .addResourceLocations("file:$storagePath/clothing/")

        // Serve try-on images
        registry.addResourceHandler("/tryons/**")
            .addResourceLocations("file:$storagePath/tryons/")
    }
    
    @Bean
    fun restTemplate(): RestTemplate {
        return RestTemplate()
    }
}


package com.fitflip.config

import org.springframework.context.annotation.Configuration
import org.springframework.context.annotation.PropertySource
import org.springframework.context.annotation.PropertySources

/**
 * Configuration class that loads environment variables for the application.
 * This ensures sensitive information like API keys and credentials are not hardcoded.
 */
@Configuration
@PropertySources(
    PropertySource("classpath:application.yml"),
    PropertySource(value = ["file:\${user.home}/.fitflip/config.properties"], ignoreResourceNotFound = true),
    PropertySource(value = ["file:./config/application.properties"], ignoreResourceNotFound = true)
)
class AppConfig {
    // This class doesn't need any methods as it's just for configuration loading
    // Spring will automatically load properties from the specified sources
}
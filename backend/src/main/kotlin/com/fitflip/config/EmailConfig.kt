package com.fitflip.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.mail.javamail.JavaMailSenderImpl

@Configuration
class EmailConfig {

    @Bean
    fun javaMailSender(): JavaMailSender {
        return JavaMailSenderImpl().apply {
            host = "localhost"
            port = 587
            username = ""
            password = ""
            
            javaMailProperties.apply {
                setProperty("mail.transport.protocol", "smtp")
                setProperty("mail.smtp.auth", "false")
                setProperty("mail.smtp.starttls.enable", "false")
                setProperty("mail.debug", "false")
            }
        }
    }
}

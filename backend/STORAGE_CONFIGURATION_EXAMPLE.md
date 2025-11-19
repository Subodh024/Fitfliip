# Storage Configuration Example

This document provides example configuration for the photo upload storage system.

## application.yml Configuration

```yaml
# Storage Configuration
storage:
  # Base URL for accessing uploaded files via HTTP
  baseUrl: ${STORAGE_BASE_URL:http://localhost:8080/storage}
  
  # Local file system path where files are stored
  localPath: ${STORAGE_LOCAL_PATH:./storage}

# File Upload Configuration
spring:
  servlet:
    multipart:
      # Maximum file size (10MB)
      max-file-size: 10MB
      # Maximum request size (10MB)
      max-request-size: 10MB
      # Enable multipart uploads
      enabled: true
      # Location for temporary files
      location: ${java.io.tmpdir}

# Logging Configuration for File Operations
logging:
  level:
    com.fitflip.service.IdmVtonService: DEBUG
    com.fitflip.controller.IdmVtonController: DEBUG
    org.springframework.web.multipart: DEBUG
```

## Environment Variables

You can override the configuration using environment variables:

```bash
# For development
export STORAGE_BASE_URL="http://localhost:8080/storage"
export STORAGE_LOCAL_PATH="./storage"

# For production
export STORAGE_BASE_URL="https://yourdomain.com/storage"
export STORAGE_LOCAL_PATH="/var/app/storage"
```

## Directory Structure

The storage system creates the following directory structure:

```
storage/
└── users/
    ├── user-1-photo-1703123456789.jpg
    ├── user-2-photo-1703123456790.png
    └── user-3-photo-1703123456791.webp
```

## File Naming Convention

Uploaded files follow this naming pattern:
- Format: `user-{userId}-photo-{timestamp}.{extension}`
- Example: `user-123-photo-1703123456789.jpg`

## Supported File Types

- **Images**: JPG, JPEG, PNG, GIF, WebP
- **Maximum Size**: 10MB
- **Validation**: Content-Type and file extension validation

## Security Considerations

1. **File Type Validation**: Only image files are allowed
2. **Size Limits**: 10MB maximum file size
3. **Path Traversal Protection**: Filenames are sanitized
4. **Access Control**: Files are stored outside web root by default

## Production Deployment

For production deployment, consider:

1. **Use a CDN**: Configure `storage.baseUrl` to point to your CDN
2. **External Storage**: Consider using AWS S3, Google Cloud Storage, or Azure Blob Storage
3. **Backup Strategy**: Implement regular backups of uploaded files
4. **Monitoring**: Monitor disk space and file upload metrics

## Static File Serving

To serve uploaded files, configure Spring Boot to serve static files:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    
    @Value("${storage.localPath}")
    private String storagePath;
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/storage/**")
                .addResourceLocations("file:" + storagePath + "/");
    }
}
```

## Troubleshooting

### Common Issues

1. **Permission Denied**: Ensure the application has write permissions to the storage directory
2. **Directory Not Found**: The application will create the directory automatically
3. **File Too Large**: Check the `max-file-size` configuration
4. **Invalid File Type**: Ensure the file is a valid image format

### Logs to Check

- Application logs for file upload operations
- System logs for file system errors
- Network logs for upload timeouts


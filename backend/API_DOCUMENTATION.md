# FitFlip Backend API Documentation

## 🎯 Overview

This document provides comprehensive API documentation for the FitFlip backend, including all Magic Loops workflows, endpoints, request/response examples, and integration details.

## 🚀 Base URL
```
http://localhost:8080/api
```

## 📋 Magic Loops Workflows

### 1. User Management & Avatar Loop

#### Register User
```http
POST /api/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "userId": 1,
  "avatarUrl": null,
  "message": "User registered successfully. Please upload photos to generate avatar."
}
```

#### Generate Avatar
```http
POST /api/avatar/generate
Content-Type: multipart/form-data

userId: 1
photos: [file1.jpg, file2.jpg, file3.jpg]
```

**Response:**
```json
{
  "userId": 1,
  "avatarUrl": "https://api.readyplayerme.com/avatars/1_avatar.glb",
  "status": "SUCCESS",
  "message": "Avatar generated successfully"
}
```

### 2. Clothing Catalog Loop

#### Import Catalog Items
```http
POST /api/catalog/import
Content-Type: application/json

[
  {
    "brandId": 1,
    "name": "Modern Denim Jacket",
    "description": "Stylish and comfortable denim jacket",
    "assetUrl": "https://example.com/jacket.jpg",
    "price": 79.99,
    "sizes": "[\"S\", \"M\", \"L\", \"XL\"]",
    "fabric": "Denim",
    "stockQuantity": 50,
    "category": "Jackets",
    "color": "Blue"
  }
]
```

**Response:**
```json
{
  "importedCount": 1,
  "failedCount": 0,
  "message": "Catalog import completed. 1 items imported successfully, 0 failed."
}
```

#### Get Catalog Items
```http
GET /api/catalog?page=0&size=20
```

**Response:**
```json
{
  "content": [
    {
      "id": 1,
      "brandId": 1,
      "name": "Modern Denim Jacket",
      "description": "Stylish and comfortable denim jacket",
      "assetUrl": "https://example.com/jacket.jpg",
      "price": 79.99,
      "sizes": "[\"S\", \"M\", \"L\", \"XL\"]",
      "fabric": "Denim",
      "stockQuantity": 50,
      "category": "Jackets",
      "color": "Blue",
      "createdAt": "2025-01-20T10:00:00",
      "isActive": true
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20
  },
  "totalElements": 1,
  "totalPages": 1
}
```

### 3. Swipe & Try-On Loop

#### Process Swipe
```http
POST /api/swipe
Content-Type: application/json

{
  "userId": 1,
  "clothingId": 1,
  "action": "LIKE"
}
```

**Response:**
```json
{
  "userId": 1,
  "clothingId": 1,
  "action": "LIKE",
  "tryOnUrl": "https://api.tryondiffusion.com/results/tryon_1642678800000.jpg",
  "message": "Item liked and virtual try-on generated successfully"
}
```

#### Get Swipe History
```http
GET /api/swipe/history/1
```

**Response:**
```json
[
  {
    "id": 1,
    "userId": 1,
    "clothingId": 1,
    "action": "LIKE",
    "timestamp": "2025-01-20T10:00:00",
    "tryOnUrl": "https://api.tryondiffusion.com/results/tryon_1642678800000.jpg"
  }
]
```

### 4. Recommendation Loop

#### Get Recommendations
```http
POST /api/recommend
Content-Type: application/json

{
  "userId": 1,
  "limit": 10
}
```

**Response:**
```json
{
  "userId": 1,
  "recommendations": [
    {
      "id": 2,
      "brandId": 1,
      "name": "Classic White Shirt",
      "description": "Elegant white shirt for formal occasions",
      "assetUrl": "https://example.com/shirt.jpg",
      "price": 49.99,
      "sizes": "[\"S\", \"M\", \"L\", \"XL\"]",
      "fabric": "Cotton",
      "stockQuantity": 75,
      "category": "Shirts",
      "color": "White",
      "createdAt": "2025-01-20T10:00:00",
      "isActive": true
    }
  ],
  "algorithm": "preference-based",
  "confidence": 0.9
}
```

### 5. Cart & Checkout Loop

#### Add to Cart
```http
POST /api/cart/add
Content-Type: application/json

{
  "userId": 1,
  "clothingId": 1,
  "quantity": 1,
  "selectedSize": "M"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Item added to cart successfully",
  "cartItem": {
    "id": 1,
    "userId": 1,
    "clothingId": 1,
    "clothingName": "Modern Denim Jacket",
    "clothingImage": "https://example.com/jacket.jpg",
    "price": 79.99,
    "quantity": 1,
    "selectedSize": "M",
    "subtotal": 79.99
  }
}
```

#### Get Cart
```http
GET /api/cart/1
```

**Response:**
```json
{
  "userId": 1,
  "items": [
    {
      "id": 1,
      "userId": 1,
      "clothingId": 1,
      "clothingName": "Modern Denim Jacket",
      "clothingImage": "https://example.com/jacket.jpg",
      "price": 79.99,
      "quantity": 1,
      "selectedSize": "M",
      "subtotal": 79.99
    }
  ],
  "subtotal": 79.99,
  "shipping": 5.99,
  "total": 85.98
}
```

#### Checkout
```http
POST /api/checkout
Content-Type: application/json

{
  "userId": 1,
  "paymentMethod": "stripe",
  "shippingAddress": "{\"street\":\"123 Main St\",\"city\":\"New York\",\"zip\":\"10001\"}",
  "paymentToken": "tok_visa"
}
```

**Response:**
```json
{
  "orderId": 1642678800000,
  "paymentStatus": "COMPLETED",
  "paymentUrl": null,
  "message": "Checkout completed successfully"
}
```

### 6. Notification Loop

#### Send Notification
```http
POST /api/notification/send
Content-Type: application/json

{
  "userId": 1,
  "notificationType": "NEW_ITEM",
  "title": "New Item Available!",
  "message": "Check out the new Modern Denim Jacket - it might be perfect for you!",
  "channel": "PUSH"
}
```

**Response:**
```json
{
  "notificationId": 1,
  "status": "PENDING",
  "message": "Notification queued for delivery"
}
```

#### Trigger New Item Notifications
```http
POST /api/notification/new-item/1
```

**Response:**
```json
{
  "success": true,
  "message": "New item notifications triggered"
}
```

## 🔧 External API Integrations

### Avatar Generation (Ready Player Me)
- **Endpoint**: `https://api.readyplayerme.com/v1/avatars`
- **Method**: POST
- **Headers**: `Authorization: Bearer {API_KEY}`
- **Body**: Multipart form data with user photos

### Virtual Try-On (TryOnDiffusion)
- **Endpoint**: `https://api.tryondiffusion.com/v1/tryon`
- **Method**: POST
- **Headers**: `Authorization: Bearer {API_KEY}`
- **Body**: JSON with avatar_url and clothing_url

### Payment Gateways

#### Stripe
```json
{
  "amount": 7999,
  "currency": "usd",
  "payment_method": "pm_card_visa"
}
```

#### eSewa
```json
{
  "amount": 7999,
  "currency": "NPR",
  "merchant_id": "your_merchant_id"
}
```

#### Khalti
```json
{
  "amount": 7999,
  "currency": "NPR",
  "public_key": "your_public_key"
}
```

### Notifications

#### Firebase Cloud Messaging
```json
{
  "to": "user_fcm_token",
  "notification": {
    "title": "New Item Available!",
    "body": "Check out the new Modern Denim Jacket"
  }
}
```

#### SendGrid Email
```json
{
  "personalizations": [
    {
      "to": [{"email": "user@example.com"}]
    }
  ],
  "from": {"email": "noreply@fitflip.com"},
  "subject": "New Item Available!",
  "content": [
    {
      "type": "text/plain",
      "value": "Check out the new Modern Denim Jacket"
    }
  ]
}
```

## 📊 Database Schema

### Tables
- `user_profile` - User information and avatar URLs
- `clothing_catalog` - Clothing items with details
- `swipe_history` - User swipe actions and try-on results
- `cart` - Shopping cart items
- `purchase_order` - Order information and payment status
- `notification_log` - Notification delivery tracking

### Key Relationships
- User → Swipe History (1:N)
- User → Cart (1:N)
- User → Purchase Orders (1:N)
- User → Notifications (1:N)
- Clothing → Swipe History (1:N)
- Clothing → Cart (1:N)
- Clothing → Purchase Orders (1:N)

## 🚀 Getting Started

1. **Start the application**:
   ```bash
   mvn spring-boot:run
   ```

2. **Test the health endpoint**:
   ```bash
   curl http://localhost:8080/api/health
   ```

3. **Register a user**:
   ```bash
   curl -X POST http://localhost:8080/api/register \
     -H "Content-Type: application/json" \
     -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
   ```

4. **Import sample catalog**:
   ```bash
   curl -X POST http://localhost:8080/api/catalog/import \
     -H "Content-Type: application/json" \
     -d '[{"brandId":1,"name":"Test Jacket","assetUrl":"https://example.com/jacket.jpg","price":79.99,"sizes":"[\"M\",\"L\"]","stockQuantity":10}]'
   ```

## 🔍 Monitoring & Logging

- **Health Check**: `GET /api/health`
- **Actuator**: `GET /actuator/health`
- **H2 Console**: `http://localhost:8080/h2-console`
- **Logs**: `logs/fitflip-backend.log`

## 🛡️ Security

- CORS enabled for all origins
- Password encryption with BCrypt
- JWT token support (ready for implementation)
- Input validation on all endpoints
- SQL injection protection via JPA

## 📈 Performance

- Async processing for notifications
- Pagination for large datasets
- Connection pooling
- Caching ready (Redis integration available)
- Database indexing on frequently queried fields

This backend provides a complete foundation for your FitFlip virtual try-on fashion app with all the requested Magic Loops workflows and external API integrations!





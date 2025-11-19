# FitFlip Backend

Backend for FitFlip - A swipe-based virtual try-on fashion app built with Spring Boot and Kotlin.

## 🎯 Features

### Magic Loops Workflows

1. **User Management & Avatar Loop**
   - User registration with photo upload
   - 3D avatar generation using external APIs
   - User profile management

2. **Clothing Catalog Loop**
   - Catalog import from partner APIs
   - Paginated catalog retrieval for swipe deck
   - Stock management

3. **Swipe & Try-On Loop**
   - Swipe tracking (like/dislike)
   - Virtual try-on generation
   - Swipe history management

4. **Recommendation Loop**
   - AI-powered recommendations based on swipe history
   - Preference analysis
   - Personalized item suggestions

5. **Cart & Checkout Loop**
   - Shopping cart management
   - Multi-payment gateway support (Stripe, eSewa, Khalti)
   - Order processing and inventory updates

6. **Notification Loop**
   - Push notifications via Firebase Cloud Messaging
   - Email notifications via SendGrid
   - SMS notifications
   - Automated triggers for new items and back-in-stock alerts

## 🚀 Quick Start

### Prerequisites

- Java 17+
- Maven 3.6+
- H2 Database (in-memory for development)

### Running the Application

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fitflip-backend
   ```

2. **Build the project**
   ```bash
   mvn clean install
   ```

3. **Run the application**
   ```bash
   mvn spring-boot:run
   ```

4. **Access the application**
   - API Base URL: `http://localhost:8080/api`
   - H2 Console: `http://localhost:8080/h2-console`
   - Actuator Health: `http://localhost:8080/actuator/health`

## 📚 API Endpoints

### User Management
- `POST /api/register` - Register new user
- `POST /api/avatar/generate` - Generate user avatar
- `GET /api/user/{userId}` - Get user profile

### Catalog Management
- `POST /api/catalog/import` - Import clothing items
- `GET /api/catalog` - Get paginated catalog items
- `GET /api/catalog/category/{category}` - Get items by category
- `GET /api/catalog/brand/{brandId}` - Get items by brand
- `GET /api/catalog/{id}` - Get specific item
- `PUT /api/catalog/{id}/stock` - Update stock quantity

### Swipe & Try-On
- `POST /api/swipe` - Process swipe action
- `GET /api/swipe/history/{userId}` - Get swipe history
- `GET /api/swipe/liked/{userId}` - Get liked items
- `GET /api/swipe/disliked/{userId}` - Get disliked items
- `GET /api/swipe/check/{userId}/{clothingId}` - Check swipe status

### Recommendations
- `POST /api/recommend` - Get personalized recommendations
- `GET /api/recommend/{userId}` - Get recommendations with query params

### Cart & Checkout
- `POST /api/cart/add` - Add item to cart
- `GET /api/cart/{userId}` - Get user's cart
- `PUT /api/cart/update` - Update cart item
- `DELETE /api/cart/{userId}/{clothingId}` - Remove from cart
- `POST /api/checkout` - Process checkout
- `GET /api/orders/{userId}` - Get order history

### Notifications
- `POST /api/notification/send` - Send notification
- `POST /api/notification/new-item/{clothingId}` - Trigger new item notifications
- `POST /api/notification/back-in-stock/{clothingId}` - Trigger back-in-stock notifications
- `POST /api/notification/order-update` - Send order update
- `POST /api/notification/recommendations` - Send recommendation notification
- `GET /api/notification/history/{userId}` - Get notification history
- `GET /api/notification/pending` - Get pending notifications

## 🔧 Configuration

### Environment Variables

Create a `.env` file or set environment variables:

```bash
# Avatar Generation API
AVATAR_API_KEY=your-ready-player-me-api-key

# Virtual Try-On API
TRYON_API_KEY=your-tryon-api-key

# Payment Gateways
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
ESEWA_SECRET_KEY=your_esewa_secret_key
ESEWA_MERCHANT_ID=your_esewa_merchant_id
KHALTI_SECRET_KEY=your_khalti_secret_key
KHALTI_PUBLIC_KEY=your_khalti_public_key

# Notifications
FCM_SERVER_KEY=your_fcm_server_key
FCM_PROJECT_ID=your_firebase_project_id
SENDGRID_API_KEY=your_sendgrid_api_key
NOTIFICATION_FROM_EMAIL=noreply@fitflip.com

# Email
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### Database Configuration

The application uses H2 in-memory database by default. For production, update `application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/fitflip
    driver-class-name: org.postgresql.Driver
    username: your-username
    password: your-password
```

## 🏗️ Architecture

### Database Schema

- `user_profile` - User information and avatar URLs
- `clothing_catalog` - Clothing items with details
- `swipe_history` - User swipe actions and try-on results
- `cart` - Shopping cart items
- `purchase_order` - Order information and payment status
- `notification_log` - Notification delivery tracking

### External Integrations

- **Avatar Generation**: Ready Player Me API
- **Virtual Try-On**: TryOnDiffusion API
- **Payments**: Stripe, eSewa, Khalti
- **Notifications**: Firebase Cloud Messaging, SendGrid
- **Email**: Spring Mail with SMTP

## 📊 Example Payloads

### User Registration
```json
POST /api/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

### Swipe Action
```json
POST /api/swipe
{
  "userId": 1,
  "clothingId": 1,
  "action": "LIKE"
}
```

### Checkout
```json
POST /api/checkout
{
  "userId": 1,
  "paymentMethod": "stripe",
  "shippingAddress": "{\"street\":\"123 Main St\",\"city\":\"New York\",\"zip\":\"10001\"}",
  "paymentToken": "tok_visa"
}
```

## 🧪 Testing

Run tests with:
```bash
mvn test
```

## 📈 Monitoring

The application includes:
- Spring Boot Actuator for health checks
- Prometheus metrics
- Comprehensive logging
- Request/response tracking

## 🚀 Deployment

### Docker
```bash
docker build -t fitflip-backend .
docker run -p 8080:8080 fitflip-backend
```

### Production Considerations
- Use PostgreSQL or MySQL for production database
- Configure proper security settings
- Set up monitoring and alerting
- Use environment-specific configurations
- Implement proper logging and error handling

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.





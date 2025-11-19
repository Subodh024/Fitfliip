# FitFlip Virtual Try-On App

A complete virtual try-on application where users upload a single profile photo and can try on clothes by swiping or uploading from their gallery. Built with Spring Boot (Kotlin), React (TypeScript), PostgreSQL, and Python AI microservice.

## 🎯 Features

- **Single Profile Photo**: Upload once, use for all virtual try-ons
- **Swipe Interface**: Browse clothes with intuitive swipe gestures
- **Gallery Upload**: Try on your own clothes from gallery
- **AI-Powered**: Real-time virtual try-on generation using IDM-VTON
- **Download & Share**: Save and share your try-on results
- **Responsive Design**: Works on desktop and mobile devices

## 🏗️ Architecture

- **Backend**: Spring Boot 3.2.0 (Kotlin) on port 8080
- **Frontend**: React 18 (TypeScript) with Vite on port 5173
- **Database**: PostgreSQL on port 5432
- **AI Service**: Python FastAPI microservice on port 9000

## 📁 Project Structure

```
C:\Users\user\FitFlip\
├── backend/                    # Spring Boot backend
│   ├── src/main/kotlin/       # Kotlin source code
│   │   └── com/fitflip/
│   │       ├── controller/    # REST controllers
│   │       ├── service/       # Business logic
│   │       ├── entity/        # Database entities
│   │       └── repository/    # Data access layer
│   ├── src/main/resources/    # Configuration files
│   │   └── python/           # Python microservice
│   └── pom.xml               # Maven dependencies
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable components
│   │   ├── lib/              # API and utilities
│   │   └── contexts/         # State management
│   └── package.json          # Node.js dependencies
├── database/                  # Database scripts
│   ├── schema.sql            # Database structure
│   └── data.sql              # Sample data
├── storage/                   # File storage
│   ├── users/                # User profile photos
│   ├── clothing/             # Clothing images
│   └── tryons/               # Generated try-on images
├── setup.bat                 # Automated setup script
├── run-all.bat               # Start all services
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites
- Java 17
- Node.js 18+
- PostgreSQL 15+
- Python 3.12.6
- Cursor IDE (recommended)

### Automated Setup (Windows)
1. **Run setup script:**
   ```bash
   setup.bat
   ```

2. **Start all services:**
   ```bash
   run-all.bat
   ```

3. **Open the app:**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:8080
   - Python: http://localhost:9000

### Manual Setup

#### 1. Database Setup
```bash
# Start PostgreSQL
net start postgresql-x64-15

# Create database
psql -U postgres -c "CREATE DATABASE fitflip;"

# Run schema and data
psql -U postgres -d fitflip -f database/schema.sql
psql -U postgres -d fitflip -f database/data.sql
```

#### 2. Python Microservice
```bash
cd backend/src/main/resources/python
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python idm_vton_generator.py
```

#### 3. Backend
Set environment variables for sensitive configuration:
```bash
set SPRING_DATASOURCE_PASSWORD=Manintheblack321
set SPRING_SECURITY_USER_PASSWORD=admin
set VTON_LIGHTX_API_KEY=53ee09e9eaeb4f799af1c3997d159b27_5207b8f805a3480994b18ef81e70f765_andoraitools
```

Then run the backend:
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

#### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🎮 How to Use

### 1. Profile Setup
- Upload a clear photo of yourself
- Ensure good lighting and visibility
- Photo will be used for all virtual try-ons

### 2. Browse Clothes
- Swipe right (❤️) to try on clothes
- Swipe left (❌) to skip
- View try-on results instantly

### 3. Gallery Upload
- Upload clothing images from your gallery
- Generate virtual try-ons with your profile photo
- Download and share results

## 🛠️ Development

### Using Cursor IDE
1. Open Cursor and select the project folder
2. Use `Ctrl+K` for AI assistance
3. Use `Ctrl+`` for integrated terminal
4. All files are ready to edit and run

### Adding New Features
- **Backend**: Add controllers, services, and entities
- **Frontend**: Create new components and pages
- **Database**: Add tables and relationships
- **AI**: Enhance the Python microservice

### Customization
- **UI Colors**: Edit `frontend/src/index.css`
- **Clothing Items**: Add to `clothing_catalog` table
- **Brands**: Add to `brands` table
- **Storage**: Configure paths in `application.yml`

## 🧪 Testing

### Test Profile Setup
1. Go to http://localhost:5173
2. Upload a profile photo
3. Verify photo is saved

### Test Browsing
1. Browse available clothes
2. Swipe right to try on
3. Check try-on generation

### Test Gallery Upload
1. Go to Try-On page
2. Upload clothing image
3. Generate try-on

## 🆘 Troubleshooting

### Common Issues
- **Port conflicts**: Change ports in configuration files
- **Database errors**: Check PostgreSQL is running
- **Python errors**: Verify virtual environment and dependencies
- **File permissions**: Run as administrator if needed

### Getting Help
1. Check logs in `backend/logs/fitflip-backend.log`
2. Use Cursor's AI assistant (`Ctrl+K`)
3. Check browser console for frontend errors
4. Verify all services are running on correct ports

## 📱 Mobile Support

The app is fully responsive and works on mobile devices:
- Touch gestures for swiping
- Mobile-optimized UI
- Camera access for photo uploads
- Responsive design for all screen sizes

## 🔧 Configuration

### Backend Configuration (`application.yml`)
The backend uses environment variables for sensitive configuration. Set the following environment variables before running:

- `SPRING_DATASOURCE_PASSWORD`: Database password
- `SPRING_SECURITY_USER_PASSWORD`: Security user password
- `VTON_LIGHTX_API_KEY`: LightX API key for VTO

Example (Windows):
```bash
set SPRING_DATASOURCE_PASSWORD=your_db_password
set SPRING_SECURITY_USER_PASSWORD=your_security_password
set VTON_LIGHTX_API_KEY=your_api_key
```

Default configuration:
```yaml
server:
  port: ${SERVER_PORT:8080}
spring:
  datasource:
    url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/fitflip}
    username: ${SPRING_DATASOURCE_USERNAME:postgres}
    password: ${SPRING_DATASOURCE_PASSWORD}
storage:
  localPath: ${STORAGE_LOCAL_PATH:C:/Users/user/FitFlip/storage}
  baseUrl: ${STORAGE_BASE_URL:http://localhost:8080}
vton:
  lightx:
    apiKey: ${VTON_LIGHTX_API_KEY}
```

### Frontend Environment Variables
The frontend uses a `.env` file for configuration. Copy `env.example` to `.env` and set the following variables:

- `VITE_API_URL`: Backend API URL (default: http://localhost:8080/api)
- `VITE_HUGGINGFACE_API_KEY`: HuggingFace API key for VTO (public key)
- Other optional variables for Firebase, Analytics, etc.

Example `.env`:
```env
VITE_API_URL=http://localhost:8080/api
VITE_HUGGINGFACE_API_KEY=your_huggingface_api_key
```

### Frontend Configuration (`vite.config.ts`)
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  }
})
```

## 📊 Database Schema

### Tables
- **user_profile**: User accounts and profile photos
- **brands**: Clothing brands
- **clothing_catalog**: Available clothing items

### Sample Data
- 5 sample brands
- 10 sample clothing items
- 1 demo user account

## 🚀 Deployment

### Production Considerations
1. **Environment Variables**: Use proper secrets management
2. **Database**: Use managed PostgreSQL service
3. **Storage**: Use cloud storage (AWS S3, etc.)
4. **AI Service**: Deploy Python service to cloud
5. **SSL**: Enable HTTPS for all services
6. **Monitoring**: Add logging and monitoring

### Cloud Deployment
- **Backend**: Deploy to AWS, Azure, or Google Cloud
- **Frontend**: Deploy to Vercel, Netlify, or similar
- **Database**: Use managed PostgreSQL service
- **AI Service**: Deploy to cloud with GPU support

## 📄 License

This project is for educational and demonstration purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For questions or issues:
1. Check the troubleshooting section
2. Use Cursor's AI assistant
3. Review the logs for error details
4. Check that all services are running correctly

---

**Built with ❤️ using Spring Boot, React, and AI**












# FitFlip Virtual Try-On App - Complete Setup Guide

## 📋 Overview
FitFlip is a virtual try-on app where users upload a single profile photo and can try on clothes by swiping or uploading from their gallery. The app uses AI to generate realistic try-on images.

## 🏗️ Architecture
- **Backend**: Spring Boot (Kotlin) on port 8080
- **Frontend**: React (TypeScript) on port 5173  
- **Database**: PostgreSQL on port 5432
- **AI Service**: Python microservice on port 9000

## 📁 Project Structure
```
C:\Users\user\FitFlip\
├── backend/                 # Spring Boot backend
├── frontend/               # React frontend
├── storage/                # File storage
│   ├── users/             # User photos
│   ├── clothing/          # Clothing images
│   └── tryons/            # Generated try-on images
└── FITFLIP_COMPLETE_APP_GUIDE.md
```

## 🛠️ Prerequisites
- **Java 17** (Download from Oracle or OpenJDK)
- **Node.js 18+** (Download from nodejs.org)
- **PostgreSQL 15+** (Download from postgresql.org)
- **Python 3.12.6** (Download from python.org)
- **Cursor IDE** (Download from cursor.sh)

## 📝 Step-by-Step Setup Instructions

### Step 1: Open Cursor and Create Project
1. Open Cursor IDE
2. Press `Ctrl+Shift+P` and type "File: New Folder"
3. Create folder: `C:\Users\user\FitFlip`
4. Press `Ctrl+Shift+P` and type "File: Open Folder"
5. Select the `C:\Users\user\FitFlip` folder

### Step 2: Create Backend Structure
1. In Cursor, right-click in the file explorer
2. Select "New Folder" and name it `backend`
3. Inside `backend`, create these folders:
   - `src/main/kotlin/com/fitflip`
   - `src/main/resources`
   - `src/main/resources/python`

### Step 3: Create Frontend Structure
1. Right-click in file explorer, select "New Folder" and name it `frontend`
2. Inside `frontend`, create these folders:
   - `src/pages`
   - `src/components`
   - `src/lib`
   - `src/contexts`

### Step 4: Create Storage Directory
1. Right-click in file explorer, select "New Folder" and name it `storage`
2. Inside `storage`, create these folders:
   - `users`
   - `clothing`
   - `tryons`

### Step 5: Set Up Database
1. Open Command Prompt (Windows + R, type `cmd`)
2. Run these commands:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE fitflip;

# Exit psql
\q
```

### Step 6: Install Python Dependencies
1. Open Command Prompt
2. Navigate to the Python directory:
```bash
cd C:\Users\user\FitFlip\backend\src\main\resources\python
```
3. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate
```
4. Install dependencies:
```bash
pip install torch==2.3.0 torchvision==0.18.0 diffusers==0.20.0 pillow==10.1.0 fastapi==0.104.1 uvicorn==0.24.0
```

## 🎯 How to Use Cursor to Create Files

### Method 1: Using Cursor's File Creation
1. Right-click in the file explorer where you want the file
2. Select "New File"
3. Type the filename (e.g., `pom.xml`)
4. Press Enter
5. Copy and paste the code I provide below

### Method 2: Using Cursor's AI Assistant
1. Press `Ctrl+K` to open Cursor's AI assistant
2. Type: "Create a new file called [filename] with this content: [paste code]"
3. Press Enter

### Method 3: Using Composer Mode
1. Press `Ctrl+Shift+P` and type "Compose"
2. Select "Composer: New"
3. Type: "Create file [filename] with [description]"
4. Paste the code when prompted

## 📋 File Creation Checklist

### Backend Files to Create:
- [ ] `backend/pom.xml`
- [ ] `backend/src/main/kotlin/com/fitflip/FitFlipApplication.kt`
- [ ] `backend/src/main/resources/application.yml`
- [ ] `backend/src/main/kotlin/com/fitflip/controller/IdmVtonController.kt`
- [ ] `backend/src/main/kotlin/com/fitflip/service/IdmVtonService.kt`
- [ ] `backend/src/main/kotlin/com/fitflip/entity/UserProfile.kt`
- [ ] `backend/src/main/kotlin/com/fitflip/entity/ClothingCatalog.kt`
- [ ] `backend/src/main/kotlin/com/fitflip/entity/Brand.kt`
- [ ] `backend/src/main/kotlin/com/fitflip/repository/UserProfileRepository.kt`
- [ ] `backend/src/main/kotlin/com/fitflip/repository/ClothingCatalogRepository.kt`
- [ ] `backend/src/main/kotlin/com/fitflip/repository/BrandRepository.kt`
- [ ] `backend/src/main/resources/python/idm_vton_generator.py`

### Frontend Files to Create:
- [ ] `frontend/package.json`
- [ ] `frontend/src/App.tsx`
- [ ] `frontend/src/pages/ProfileSetup.tsx`
- [ ] `frontend/src/pages/Browse.tsx`
- [ ] `frontend/src/pages/TryOn.tsx`
- [ ] `frontend/src/lib/api/idmVtonApi.ts`
- [ ] `frontend/src/contexts/AuthContext.tsx`
- [ ] `frontend/src/components/ui/button.tsx`
- [ ] `frontend/src/components/ui/card.tsx`
- [ ] `frontend/src/components/ui/input.tsx`
- [ ] `frontend/src/components/ui/progress.tsx`
- [ ] `frontend/src/components/ui/toast.tsx`

### Database Files:
- [ ] `database/schema.sql`
- [ ] `database/data.sql`

## 🚀 Running the Application

### 1. Start Database
```bash
# Start PostgreSQL service
net start postgresql-x64-15
```

### 2. Start Python Microservice
```bash
cd C:\Users\user\FitFlip\backend\src\main\resources\python
venv\Scripts\activate
python idm_vton_generator.py
```

### 3. Start Backend
```bash
cd C:\Users\user\FitFlip\backend
mvn spring-boot:run
```

### 4. Start Frontend
```bash
cd C:\Users\user\FitFlip\frontend
npm install
npm run dev
```

### 5. Access Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:8080
- Python Service: http://localhost:9000

## 🧪 Testing the App

### Test Profile Setup:
1. Go to http://localhost:5173
2. Click "Setup Profile"
3. Upload a clear photo of yourself
4. Click "Save Photo"

### Test Browsing:
1. Go to "Browse Clothes"
2. Swipe right on clothes you like
3. Click "Try On" to generate virtual try-on

### Test Gallery Upload:
1. Go to "Try On"
2. Click "Upload from Gallery"
3. Select a clothing image
4. Click "Generate Try-On"

## 🆘 Troubleshooting

### Common Issues:
1. **Port already in use**: Change ports in configuration files
2. **Database connection failed**: Check PostgreSQL is running
3. **Python dependencies missing**: Reinstall with pip
4. **File permissions**: Run as administrator

### Getting Help:
1. Check the logs in `backend/logs/`
2. Use Cursor's AI assistant (`Ctrl+K`) to ask questions
3. Check browser console for frontend errors

## 📚 Next Steps

After setup:
1. Test all features
2. Customize the UI colors and branding
3. Add more clothing items to the database
4. Deploy to a cloud service when ready

---

**Note**: This guide assumes you're using Windows. For Mac/Linux, adjust the commands accordingly.


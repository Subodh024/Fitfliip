# FitFlip Virtual Try-On App - Setup and Run Guide

## 🚀 Quick Start Guide

### Prerequisites
- **Java 17** (Download from [Oracle](https://www.oracle.com/java/technologies/downloads/) or [OpenJDK](https://openjdk.org/))
- **Node.js 18+** (Download from [nodejs.org](https://nodejs.org/))
- **PostgreSQL 15+** (Download from [postgresql.org](https://www.postgresql.org/download/))
- **Python 3.12.6** (Download from [python.org](https://www.python.org/downloads/))
- **Cursor IDE** (Download from [cursor.sh](https://cursor.sh/))

### Step 1: Database Setup

1. **Start PostgreSQL service:**
   ```bash
   # Windows
   net start postgresql-x64-15
   
   # Or start from Services.msc
   ```

2. **Create database:**
   ```bash
   psql -U postgres
   CREATE DATABASE fitflip;
   \q
   ```

3. **Run schema and data:**
   ```bash
   psql -U postgres -d fitflip -f database/schema.sql
   psql -U postgres -d fitflip -f database/data.sql
   ```

### Step 2: Python Microservice Setup

1. **Navigate to Python directory:**
   ```bash
   cd backend/src/main/resources/python
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Start Python service:**
   ```bash
   python idm_vton_generator.py
   ```
   *Service will run on http://localhost:9000*

### Step 3: Backend Setup

1. **Navigate to backend:**
   ```bash
   cd backend
   ```

2. **Build and run:**
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```
   *Backend will run on http://localhost:8080*

### Step 4: Frontend Setup

1. **Navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```
   *Frontend will run on http://localhost:5173*

### Step 5: Access the App

1. **Open browser and go to:** http://localhost:5173
2. **Upload your profile photo** in the setup screen
3. **Browse clothes** and swipe right to try them on
4. **Use gallery upload** to try on your own clothes

## 🛠️ Using Cursor IDE

### Opening the Project
1. Open Cursor IDE
2. Press `Ctrl+Shift+P` and type "File: Open Folder"
3. Select `C:\Users\user\FitFlip`
4. All files will be visible in the file explorer

### Creating Files
1. Right-click in file explorer where you want the file
2. Select "New File"
3. Type the filename and press Enter
4. Copy and paste the code from the guide

### Running Commands
1. Press `Ctrl+`` to open terminal in Cursor
2. Run the setup commands above
3. Use `Ctrl+C` to stop running services

### Debugging
1. Use `Ctrl+K` to open AI assistant for help
2. Check logs in `backend/logs/fitflip-backend.log`
3. Check browser console for frontend errors

## 📁 Project Structure

```
C:\Users\user\FitFlip\
├── backend/                    # Spring Boot backend
│   ├── src/main/kotlin/       # Kotlin source code
│   ├── src/main/resources/    # Configuration files
│   └── pom.xml               # Maven dependencies
├── frontend/                  # React frontend
│   ├── src/                  # TypeScript source code
│   └── package.json          # Node.js dependencies
├── database/                  # Database scripts
│   ├── schema.sql            # Database structure
│   └── data.sql              # Sample data
└── storage/                   # File storage
    ├── users/                # User photos
    ├── clothing/             # Clothing images
    └── tryons/               # Generated try-ons
```

## 🧪 Testing the App

### Test Profile Setup
1. Go to http://localhost:5173
2. Upload a clear photo of yourself
3. Verify the photo is saved

### Test Browsing
1. Go to "Browse Clothes"
2. Swipe right on clothes you like
3. Wait for try-on generation
4. View the result

### Test Gallery Upload
1. Go to "Try On" page
2. Click "Upload from Gallery"
3. Select a clothing image
4. Generate try-on

## 🆘 Troubleshooting

### Common Issues

**Port already in use:**
- Change ports in `application.yml` (backend) or `vite.config.ts` (frontend)

**Database connection failed:**
- Check PostgreSQL is running: `net start postgresql-x64-15`
- Verify password in `application.yml`

**Python dependencies missing:**
- Reinstall: `pip install -r requirements.txt`
- Check Python version: `python --version`

**File permissions:**
- Run Command Prompt as Administrator
- Check storage directory permissions

### Getting Help

1. **Check logs:**
   - Backend: `backend/logs/fitflip-backend.log`
   - Python: Console output
   - Frontend: Browser console (F12)

2. **Use Cursor AI:**
   - Press `Ctrl+K` and ask questions
   - Describe the error you're seeing

3. **Verify services:**
   - Backend: http://localhost:8080/actuator/health
   - Python: http://localhost:9000/health
   - Frontend: http://localhost:5173

## 🎯 Features

- ✅ **Single Profile Photo**: Upload once, use for all try-ons
- ✅ **Swipe Interface**: Browse clothes with swipe gestures
- ✅ **Gallery Upload**: Try on your own clothes
- ✅ **Real-time Generation**: AI-powered virtual try-on
- ✅ **Download & Share**: Save and share your try-ons
- ✅ **Responsive Design**: Works on desktop and mobile

## 📱 Mobile Support

The app is fully responsive and works on mobile devices:
- Touch gestures for swiping
- Mobile-optimized UI
- Camera access for photo uploads

## 🔧 Customization

### Adding More Clothes
1. Add entries to `clothing_catalog` table
2. Upload images to `storage/clothing/`
3. Update `asset_url` in database

### Changing UI Colors
1. Edit `frontend/src/index.css`
2. Modify Tailwind classes in components
3. Update gradient backgrounds

### Adding New Features
1. Backend: Add new endpoints in controllers
2. Frontend: Create new components and pages
3. Database: Add new tables as needed

---

**Need help?** Use Cursor's AI assistant (`Ctrl+K`) or check the logs for error details.












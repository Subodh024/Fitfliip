@echo off
echo Setting up FitFlip Virtual Try-On App...
echo.

echo [1/6] Creating storage directories...
mkdir storage\users 2>nul
mkdir storage\clothing 2>nul
mkdir storage\tryons 2>nul
icacls storage /grant Everyone:F /T >nul 2>&1
echo Storage directories created.
echo.

echo [2/6] Setting up database...
echo Creating database and tables...
psql -U postgres -c "CREATE DATABASE fitflip;" 2>nul
psql -U postgres -d fitflip -f database\schema.sql
psql -U postgres -d fitflip -f database\data.sql
echo Database setup complete.
echo.

echo [3/6] Setting up Python environment...
cd backend\src\main\resources\python
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
cd ..\..\..\..\..\..
echo Python environment setup complete.
echo.

echo [4/6] Installing backend dependencies...
cd backend
mvn clean install -q
cd ..
echo Backend dependencies installed.
echo.

echo [5/6] Installing frontend dependencies...
cd frontend
npm install
cd ..
echo Frontend dependencies installed.
echo.

echo [6/6] Setup complete!
echo.
echo To start the app, run: run-all.bat
echo Or start services individually:
echo - Python: cd backend\src\main\resources\python && venv\Scripts\activate && python idm_vton_generator.py
echo - Backend: cd backend && mvn spring-boot:run
echo - Frontend: cd frontend && npm run dev
echo.
pause












@echo off
echo Starting FitFlip Virtual Try-On App...
echo.

echo [1/4] Starting PostgreSQL...
net start postgresql-x64-15
if %errorlevel% neq 0 (
    echo Warning: PostgreSQL might already be running or not installed
)
echo.

echo [2/4] Starting Python Microservice...
start "Python Service" cmd /k "cd /d backend\src\main\resources\python && venv\Scripts\activate && python idm_vton_generator.py"
timeout /t 5 /nobreak >nul
echo.

echo [3/4] Starting Backend...
start "Backend Service" cmd /k "cd /d backend && mvn spring-boot:run"
timeout /t 10 /nobreak >nul
echo.

echo [4/4] Starting Frontend...
start "Frontend Service" cmd /k "cd /d frontend && npm run dev"
timeout /t 5 /nobreak >nul
echo.

echo All services started!
echo.
echo Services:
echo - Frontend: http://localhost:5173
echo - Backend:  http://localhost:8080
echo - Python:  http://localhost:9000
echo.
echo Press any key to open the app in your browser...
pause >nul
start http://localhost:5173












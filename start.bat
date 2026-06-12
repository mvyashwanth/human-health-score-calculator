@echo off
echo ============================================
echo   Tool-86 Health Score Calculator
echo   Starting all services...
echo ============================================
echo.

REM Check Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Java not found. Install Java 17 from https://adoptium.net
    pause
    exit /b 1
)

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python not found. Install Python 3.11 from https://python.org
    pause
    exit /b 1
)

REM Check Maven
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Maven not found. Install Maven from https://maven.apache.org
    pause
    exit /b 1
)

echo [1/3] Starting AI Service on port 5000...
start "Tool86 AI Service" cmd /k "cd /d %~dp0ai-service && pip install -r requirements.txt -q && python app.py"
timeout /t 3 /nobreak >nul

echo [2/3] Starting Backend on port 9090...
start "Tool86 Backend" cmd /k "cd /d %~dp0backend && set DB_HOST=localhost&& set DB_PORT=5432&& set DB_NAME=tool86db&& set DB_USER=tool86user&& set DB_PASSWORD=MyPass123&& set JWT_SECRET=Tool86SecretKeyForJWTSigningMustBe32CharsLong!!&& set AI_SERVICE_URL=http://localhost:5000&& set SERVER_PORT=9090&& set MAIL_HOST=smtp.gmail.com&& set MAIL_PORT=587&& set MAIL_USERNAME=test@gmail.com&& set MAIL_PASSWORD=testpassword&& mvn spring-boot:run"

echo [3/3] Starting Frontend on port 3000...
start "Tool86 Frontend" cmd /k "cd /d %~dp0..\tool86-frontend && npm run dev"

echo.
echo ============================================
echo   All services starting!
echo   Wait 30-60 seconds then open:
echo   http://localhost:3000
echo   Login: admin / Admin@123
echo ============================================
pause

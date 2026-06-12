# Tool-86 — Health Score Calculator

AI-powered health score calculator — Capstone Project | Sprint: 14 April – 9 May 2026

---

## Architecture

```
[React 18 Frontend :3000]
        ↓ /api proxy
[Spring Boot Backend :9090]  ←→  [PostgreSQL :5432]
        ↓
[Flask AI Service :5000]  →  [Groq LLaMA-3.3-70b]
```

---

## Quick Start (No Docker)

### Prerequisites — Install These First

| Tool | Download | Version |
|------|----------|---------|
| Java JDK | https://adoptium.net | 17 |
| Maven | https://maven.apache.org | 3.9+ |
| Python | https://python.org | 3.11 |
| Node.js | https://nodejs.org | 20 LTS |
| PostgreSQL | https://postgresql.org/download | 15 |

### Step 1 — Setup Database

Install PostgreSQL, then open pgAdmin 4 and run:

```sql
CREATE DATABASE tool86db;
CREATE USER tool86user WITH PASSWORD 'MyPass123';
GRANT ALL PRIVILEGES ON DATABASE tool86db TO tool86user;
\c tool86db
GRANT ALL ON SCHEMA public TO tool86user;
```

### Step 2 — Get Groq API Key (Free)

Go to https://console.groq.com → Sign up → Create API Key
Copy the key (starts with gsk_...)

### Step 3 — Start AI Service (Terminal 1)

```bash
cd ai-service
pip install -r requirements.txt
python app.py
```

Wait for: `✅ describe blueprint registered`

### Step 4 — Start Backend (Terminal 2)

Windows PowerShell:
```powershell
cd backend
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
$env:DB_NAME="tool86db"
$env:DB_USER="tool86user"
$env:DB_PASSWORD="MyPass123"
$env:JWT_SECRET="Tool86SecretKeyForJWTSigningMustBe32CharsLong!!"
$env:AI_SERVICE_URL="http://localhost:5000"
$env:SERVER_PORT="9090"
$env:MAIL_HOST="smtp.gmail.com"
$env:MAIL_PORT="587"
$env:MAIL_USERNAME="test@gmail.com"
$env:MAIL_PASSWORD="testpassword"
mvn spring-boot:run
```

Wait for: `Started Tool86Application in X seconds`

### Step 5 — Start Frontend (Terminal 3)

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000
Login: admin / Admin@123

---

## URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:9090 |
| Swagger UI | http://localhost:9090/swagger-ui.html |
| AI Service | http://localhost:5000/health |

---

## Running Tests

### Backend (JUnit 5):
```bash
cd backend
mvn test
```

### AI Service (pytest):
```bash
cd ai-service
pip install pytest
pytest tests/ -v
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS + Recharts |
| Backend | Java 17 + Spring Boot 3.2 + Spring Security + JWT |
| Database | PostgreSQL 15 + Flyway migrations |
| AI | Python 3.11 + Flask 3.0 + Groq LLaMA-3.3-70b |
| Docs | SpringDoc OpenAPI / Swagger |

---

## Default Login

- Username: `admin`
- Password: `Admin@123`

---

## Common Errors

| Error | Fix |
|-------|-----|
| `ConflictingBeanDefinitionException: aiServiceClient` | Fixed — only one AiServiceClient in service package |
| `Port 8080 busy` | Backend runs on 9090, not 8080 |
| `@import must precede` | Fixed — @import is first in index.css |
| `Redis connection refused` | Fixed — using simple cache, no Redis needed |
| `Cannot connect to Docker daemon` | Fixed — Docker not required |

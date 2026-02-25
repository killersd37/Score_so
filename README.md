# Score'So MVP - Financial Inclusion for Ivory Coast

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

> A revolutionary **fintech platform** that analyzes Mobile Money transactions to generate credit scores and facilitate loans for underserved populations in **Ivory Coast**.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#-project-architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Available Scripts](#-available-scripts)
- [API Documentation](#-api-documentation)
- [Environment Configuration](#-environment-configuration)
- [Services](#-services)
- [Features](#-key-features)
- [Security](#-security)
- [Troubleshooting](#-troubleshooting)

## Overview

Score'So bridges the gap for users without traditional credit history by analyzing their **Mobile Money (Momo) transaction patterns** through advanced ML models. The platform generates financial scores, enables microloans, and promotes financial inclusion through innovative technologies.

**Target Users**: Unbanked/underbanked populations in Ivory Coast using MTN, Orange, or Moov mobile money.

## 🏗 Project Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (Mobile)                     │
│     React Native + Expo + Redux + React Navigation     │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST
┌────────────────────▼────────────────────────────────────┐
│              Backend API (NestJS)                       │
│  • Auth Module (JWT)                                    │
│  • Scoring Module                                       │
│  • Loans Module                                         │
│  • User Management                                      │
└────────────┬──────────────┬──────────────────────────────┘
             │              │
      ┌──────▼─────┐   ┌────▼──────────┐
      │  PostgreSQL│   │   MongoDB     │
      │  (Prisma)  │   │  (Mongoose)   │
      └────────────┘   └───────────────┘
             │
      ┌──────▼────────────┐
      │ AI Microservice   │
      │ FastAPI + ML      │
      │ (Port 8000)       │
      └───────────────────┘
```

### Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React Native, Expo, Redux Toolkit | Cross-platform mobile app |
| **Backend** | NestJS, TypeScript, Prisma | REST API, business logic |
| **Database** | PostgreSQL, MongoDB | User data, transaction logs |
| **AI/ML** | FastAPI, Scikit-Learn, Random Forest | Score calculation engine |
| **Infrastructure** | Docker, Docker Compose | Containerization & orchestration |
| **Authentication** | JWT, Bcrypt | Secure access control |

## Prerequisites

- **Docker** & **Docker Compose** (latest stable)
- **Node.js** v18 or higher
- **Python** 3.10 or higher
- **npm** v8+
- **Git**

## 🚀 Quick Start

### 1️⃣ Clone and Configure

```bash
git clone https://github.com/your-org/score-so.git
cd score-so

# Copy environment template (if available)
cp .env.example .env
```

### 2️⃣ Start All Services (Docker)

```bash
docker-compose up -d
```

This launches:
- **PostgreSQL** on port 5432
- **MongoDB** on port 27017
- **Backend** on port 3000
- **AI Service** on port 8000

### 3️⃣ Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run start:dev
```

**Swagger Documentation**: Open http://localhost:3000/docs

### 4️⃣ AI Service Setup

```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

**Service Health**: http://localhost:8000/docs

### 5️⃣ Mobile App Setup

```bash
cd mobile
npm install
npx expo start
# Scan QR code with Expo Go (iOS/Android)
```

## � Docker Commands

### Quick Reference

```bash
# Start all services in the background
docker-compose up -d

# Stop all services
docker-compose down

# View status of all services
docker-compose ps

# View detailed status
docker-compose ps --all

# See logs in real-time (all services)
docker-compose logs -f

# See logs for specific service
docker-compose logs -f backend
docker-compose logs -f ai-service
docker-compose logs -f postgres
docker-compose logs -f mongodb

# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart ai-service

# Remove all volumes (WARNING: deletes database data)
docker-compose down -v

# Rebuild services after code changes
docker-compose up -d --build

# Execute command inside running container
docker-compose exec backend npm run prisma:migrate

# View resource usage
docker stats
```

### Useful Debugging Commands

```bash
# Check if services are responding
curl http://localhost:3000/docs         # Backend Swagger
curl http://localhost:8000/docs         # AI Service Swagger

# Connect to database directly
psql -h localhost -U postgres -d scoreso

# Check MongoDB connection
mongosh mongodb://localhost:27017

# View detailed logs with timestamps
docker-compose logs --timestamps -f

# Stop and remove containers (keep volumes)
docker-compose down

# Full cleanup (containers + volumes + images)
docker-compose down -v --remove-orphans
```

## �📁 Project Structure

```
score-so/
├── backend/                    # NestJS REST API
│   ├── src/
│   │   ├── auth/              # Authentication (JWT)
│   │   ├── scoring/           # Credit scoring logic
│   │   ├── loans/             # Loan management
│   │   ├── user/              # User profiles
│   │   ├── prisma/            # Database service
│   │   └── common/            # Shared utilities
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── ai-service/                 # FastAPI ML Service
│   ├── main.py                # Entry point
│   ├── requirements.txt
│   └── Dockerfile
│
├── mobile/                      # React Native App
│   ├── src/
│   │   ├── screens/           # App screens
│   │   ├── store/             # Redux state
│   │   └── i18n/              # Translations
│   ├── package.json
│   └── App.tsx
│
├── docker-compose.yml          # Service orchestration
├── README.md                   # This file
└── .env.example                # Environment template
```

## 📜 Available Scripts

### Backend

```bash
cd backend

npm run start          # Production start
npm run start:dev      # Watch mode with hot reload
npm run build          # TypeScript compilation
npm run lint           # Code linting
npm run prisma:generate # Generate Prisma client
npm run prisma:migrate  # Database migrations
npm run seed           # Seed sample data
```

### AI Service

```bash
cd ai-service

python main.py                    # Start server
python -m pytest                  # Run tests (when added)
```

### Mobile

```bash
cd mobile

npm start              # Start Expo server
npm run android       # Run on Android device/emulator
npm run ios           # Run on iOS simulator
npm run web           # Run in web browser
```

## 🔌 API Documentation

### Base URL
- **Development**: `http://localhost:3000`
- **Swagger UI**: `http://localhost:3000/docs`

### 🔐 Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register with phone number | ❌ |
| POST | `/auth/login` | Login and get JWT token | ❌ |
| POST | `/auth/verify-otp` | Verify OTP (demo: `123456`) | ❌ |

**Example: Register**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+22507123456",
    "firstName": "Jean",
    "lastName": "Dupont"
  }'
```

### 📊 Scoring Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/scoring/simulate-momo` | Generate 90 days of mock transactions | ✅ JWT |
| POST | `/scoring/calculate` | Calculate credit score via ML model | ✅ JWT |
| GET | `/scoring/latest` | Get most recent score | ✅ JWT |

**Example: Calculate Score**
```bash
curl -X POST http://localhost:3000/scoring/calculate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Response**:
```json
{
  "id": "uuid-123",
  "value": 72,
  "amountEligible": 150000,
  "features": {
    "transaction_frequency": 0.55,
    "average_amount": 25000,
    "regularity_score": 0.8,
    "diversification_index": 0.75,
    "account_seniority_days": 120
  },
  "createdAt": "2025-02-24T10:30:00Z"
}
```

### 💰 Loans Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/loans/request` | Submit loan request | ✅ JWT |
| GET | `/loans/my-requests` | View your loan requests | ✅ JWT |
| GET | `/loans/:id` | Get loan details | ✅ JWT |

### 🤝 User Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/user/profile` | Get user profile | ✅ JWT |
| PUT | `/user/profile` | Update user profile | ✅ JWT |

## 🌍 Environment Configuration

Create a `.env` file in the project root:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/score_so"
MONGO_URL="mongodb://localhost:27017/score_so"

# JWT
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRATION="24h"

# AI Service
AI_SERVICE_URL="http://localhost:8000"

# Server
PORT=3000
NODE_ENV="development"

# Redis (for rate limiting)
REDIS_URL="redis://localhost:6379"

# CORS
CORS_ORIGIN="http://localhost:8081"
```

## 🔗 Services

### 1. Backend API (NestJS)
- **Port**: 3000
- **Health Check**: `http://localhost:3000/health`
- **Docs**: `http://localhost:3000/docs`

### 2. AI Service (FastAPI)
- **Port**: 8000
- **Docs**: `http://localhost:8000/docs`
- **Health Check**: `http://localhost:8000/health`

### 3. PostgreSQL
- **Port**: 5432
- **Database**: `score_so`

### 4. MongoDB
- **Port**: 27017
- **Database**: `score_so`

## ✨ Key Features

### ✅ Implemented

- **AI Scoring Engine**: Random Forest model with 5 financial features
- **Mobile Money Integration**: Simulated Momo transaction analysis
- **JWT Authentication**: Secure token-based access
- **Multilingual Support**: French & Dioula (i18n ready)
- **Transaction History**: MongoDB logging with Mongoose
- **Rate Limiting**: Throttler protection on sensitive endpoints
- **API Documentation**: Swagger/OpenAPI integrated
- **Docker Support**: Full containerization

### 🚧 In Development

- Cercle de Confiance (social credit system)
- Financial Passport (PDF export)
- Admin Dashboard
- Real Momo integration

## 🔒 Security Features

✅ **JWT Tokens** - Stateless authentication with expiration  
✅ **Bcrypt Hashing** - Secure password storage  
✅ **Rate Limiting** - DDoS protection (10 requests/60s)  
✅ **DTO Validation** - Input sanitization with class-validator  
✅ **CORS** - Cross-origin request restrictions  
✅ **Environment Secrets** - Sensitive data via .env  
✅ **SQL Injection Prevention** - Prisma ORM safety  

## 🐛 Troubleshooting

### Backend won't start
```bash
# Clear build artifacts
rm -rf dist/

# Regenerate Prisma client
npx prisma generate

# Rebuild
npm run build
npm run start:dev
```

### Database connection refused
```bash
# Check Docker services
docker-compose ps

# Restart services
docker-compose restart

# View logs
docker-compose logs postgres
```

### AI Service import errors
```bash
# Recreate Python environment
rm -rf venv/
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Mobile app blank screen
```bash
# Clear cache and rebuild
cd mobile
rm -rf node_modules .expo
npm install
npx expo start --clear
```

### Port already in use
```bash
# Change port in .env or use Docker
# Or kill process on port (Linux/Mac)
lsof -ti:3000 | xargs kill -9

# Windows PowerShell
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [FastAPI Guide](https://fastapi.tiangolo.com/)
- [React Native Docs](https://reactnative.dev/)
- [Prisma ORM](https://www.prisma.io/)
- [Docker Compose](https://docs.docker.com/compose/)

## 📝 License

This project is licensed under the **MIT License** - see the LICENSE file for details.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For issues, questions, or feedback:
- Open an issue on GitHub
- Contact: support@score-so.io
- Documentation: https://docs.score-so.io


---

**Made with ❤️ for Financial Inclusion in Africa**

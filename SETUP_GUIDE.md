# IIITM Insight - Complete Setup Guide

This guide covers all manual configuration needed to set up and run the IIITM Insight project locally or in production.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start (Development)](#quick-start-development)
3. [Manual Configuration](#manual-configuration)
4. [Database Setup](#database-setup)
5. [Email Configuration](#email-configuration)
6. [File Storage Configuration](#file-storage-configuration)
7. [Running the Application](#running-the-application)
8. [Troubleshooting](#troubleshooting)
9. [Production Deployment](#production-deployment)

---

## 🔧 Prerequisites

### Required Software

| Software | Minimum Version | Purpose |
|----------|----------------|---------|
| Node.js | 18.x or higher | Backend runtime |
| npm | 9.x or higher | Package manager |
| Docker | 20.10+ | Container runtime (optional) |
| Docker Compose | 2.0+ | Multi-container orchestration (optional) |
| PostgreSQL | 15+ | Primary database (if not using Docker) |
| MongoDB | 6+ | Activity feeds & logs (if not using Docker) |
| Redis | 7+ | Caching & sessions (if not using Docker) |
| Git | 2.30+ | Version control |

### System Requirements

- **RAM**: 4GB minimum (8GB recommended)
- **Storage**: 20GB free space
- **OS**: Linux (Ubuntu 20.04+), macOS (10.15+), or Windows 10/11 with WSL2

### Installing Prerequisites

#### Ubuntu/Debian
```bash
# Update package list
sudo apt update

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Docker & Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo apt install docker-compose-plugin

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

#### macOS
```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node@18

# Install Docker Desktop
brew install --cask docker
```

#### Windows
1. Install [Node.js 18 LTS](https://nodejs.org/)
2. Install [Docker Desktop](https://www.docker.com/products/docker-desktop)
3. Install [Git for Windows](https://git-scm.com/download/win)
4. Enable WSL2 for better Docker performance

---

## 🚀 Quick Start (Development)

### Option 1: Using Docker (Recommended)

This is the **easiest way** to get started as Docker handles all database dependencies.

```bash
# 1. Clone the repository
git clone <repository-url>
cd iiitm-insight

# 2. Create environment file
cp .env.docker.example .env

# 3. Edit .env file (see configuration section below)
nano .env  # or use your preferred editor

# 4. Make scripts executable
chmod +x start-dev.sh start-prod.sh backup.sh

# 5. Start all services
./start-dev.sh

# Wait for all services to start (approximately 30-60 seconds)
```

**Access URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- PostgreSQL: localhost:5432
- MongoDB: localhost:27017
- Redis: localhost:6379

### Option 2: Manual Setup (Without Docker)

If you prefer not to use Docker, you'll need to install and configure databases manually.

```bash
# 1. Clone the repository
git clone <repository-url>
cd iiitm-insight

# 2. Install PostgreSQL, MongoDB, and Redis locally
# (See Database Setup section below)

# 3. Set up Backend
cd server
npm install
cp .env.example .env
# Edit .env with your local database credentials
npm run migrate  # Run database migrations
npm run dev      # Start backend server

# 4. Set up Frontend (in a new terminal)
cd client
npm install
cp .env.example .env
# Edit .env with API URL
npm run dev      # Start frontend server
```

---

## ⚙️ Manual Configuration

### 1. Backend Environment Variables (.env in root directory)

Create a `.env` file in the **root directory** by copying `.env.docker.example`:

```bash
cp .env.docker.example .env
```

**Required Configurations:**

```env
# ======================
# APPLICATION SETTINGS
# ======================
NODE_ENV=development
CLIENT_URL=http://localhost:3000
SERVER_PORT=5000

# ======================
# DATABASE CONFIGURATION
# ======================

# PostgreSQL (Primary Database)
POSTGRES_HOST=postgres          # Use 'localhost' if not using Docker
POSTGRES_PORT=5432
POSTGRES_DB=iiitm_insight
POSTGRES_USER=admin
POSTGRES_PASSWORD=your_secure_password_here  # ⚠️ CHANGE THIS

# MongoDB (Activity Feeds & Logs)
MONGODB_URI=mongodb://mongodb:27017/iiitm_insight  # Use 'mongodb://localhost:27017/iiitm_insight' without Docker
MONGODB_PORT=27017

# Redis (Caching & Sessions)
REDIS_HOST=redis                # Use 'localhost' if not using Docker
REDIS_PORT=6379
REDIS_PASSWORD=                 # Optional, leave empty for development

# Elasticsearch (Search Engine - Optional)
ELASTICSEARCH_NODE=http://elasticsearch:9200
ELASTICSEARCH_PORT=9200

# ======================
# SECURITY CONFIGURATION
# ======================

# JWT Tokens - ⚠️ MUST CHANGE IN PRODUCTION
JWT_SECRET=your-super-secret-jwt-key-min-32-chars-random-string
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars-random-string
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Generate strong secrets using:
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# ======================
# EMAIL CONFIGURATION
# ======================

# Gmail SMTP (Most Common)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com           # ⚠️ CHANGE THIS
EMAIL_PASSWORD=your-app-specific-password  # ⚠️ CHANGE THIS (see below)
EMAIL_FROM=IIITM Insight <noreply@iiitm-insight.com>

# Other Email Providers:
# - Outlook: smtp-mail.outlook.com:587
# - Yahoo: smtp.mail.yahoo.com:465
# - SendGrid: smtp.sendgrid.net:587

# ======================
# FILE STORAGE
# ======================

# Local File Storage (Default)
MAX_FILE_SIZE=10485760           # 10MB in bytes
UPLOAD_PATH=./uploads

# AWS S3 (Optional - for production)
USE_S3=false                     # Set to 'true' to use S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=iiitm-insight-uploads
```

### 2. Frontend Environment Variables

Create `.env` file in the **client** directory:

```bash
cd client
cp .env.example .env
```

**Edit `client/.env`:**

```env
# ======================
# API CONFIGURATION
# ======================
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000

# ======================
# APP CONFIGURATION
# ======================
VITE_APP_NAME=IIITM Insight
VITE_APP_VERSION=1.0.0

# ======================
# FILE UPLOAD LIMITS
# ======================
VITE_MAX_FILE_SIZE=52428800      # 50MB
VITE_MAX_IMAGE_SIZE=5242880      # 5MB
VITE_ALLOWED_FILE_TYPES=.pdf,.doc,.docx,.ppt,.pptx
VITE_ALLOWED_IMAGE_TYPES=.jpg,.jpeg,.png,.gif,.webp

# ======================
# FEATURE FLAGS
# ======================
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_PWA=true
VITE_ENABLE_DARK_MODE=true

# ======================
# PAGINATION & CACHE
# ======================
VITE_ITEMS_PER_PAGE=20
VITE_CACHE_DURATION=300000       # 5 minutes
```

---

## 🗄️ Database Setup

### Using Docker (Automatic)

If you're using Docker, databases are automatically set up. Skip to the next section.

### Manual Database Installation

#### PostgreSQL Setup

**Ubuntu/Debian:**
```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
```

**Inside PostgreSQL:**
```sql
CREATE DATABASE iiitm_insight;
CREATE USER admin WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE iiitm_insight TO admin;
\q
```

**macOS:**
```bash
# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb iiitm_insight
```

#### MongoDB Setup

**Ubuntu/Debian:**
```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Install MongoDB
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community@6.0
brew services start mongodb-community@6.0
```

#### Redis Setup

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server

# Start Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Test Redis
redis-cli ping
# Should return: PONG
```

**macOS:**
```bash
brew install redis
brew services start redis

# Test Redis
redis-cli ping
```

### Running Database Migrations

After databases are set up:

```bash
cd server

# Install dependencies
npm install

# Run migrations (creates all tables)
npm run migrate

# (Optional) Seed initial data
npm run seed
```

---

## 📧 Email Configuration

Email is used for user verification, password resets, and notifications.

### Gmail Setup (Recommended for Development)

1. **Enable 2-Factor Authentication**
   - Go to: https://myaccount.google.com/security
   - Enable "2-Step Verification"

2. **Create App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Enter "IIITM Insight"
   - Copy the 16-character password

3. **Update .env file:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=abcd efgh ijkl mnop  # App password from step 2
   EMAIL_FROM=IIITM Insight <noreply@iiitm-insight.com>
   ```

### Alternative Email Providers

#### Outlook/Office 365
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
```

#### SendGrid (Production Recommended)
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
```

#### Mailgun
```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-mailgun-smtp-username
EMAIL_PASSWORD=your-mailgun-smtp-password
```

### Testing Email Configuration

```bash
cd server
node -e "
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  auth: {
    user: 'your-email@gmail.com',
    pass: 'your-app-password'
  }
});
transporter.verify().then(() => console.log('✅ Email configured correctly!')).catch(err => console.error('❌ Email error:', err));
"
```

---

## 📁 File Storage Configuration

### Local File Storage (Default)

Files are stored in the `server/uploads` directory by default.

**Configuration:**
```env
USE_S3=false
MAX_FILE_SIZE=10485760  # 10MB
UPLOAD_PATH=./uploads
```

**Manual Setup:**
```bash
# Create uploads directory
mkdir -p server/uploads
chmod 755 server/uploads
```

### AWS S3 Storage (Production)

For production, it's recommended to use AWS S3 for file storage.

#### Setup Steps:

1. **Create AWS Account**
   - Sign up at: https://aws.amazon.com/

2. **Create S3 Bucket**
   - Go to S3 Console
   - Click "Create bucket"
   - Bucket name: `iiitm-insight-uploads` (must be globally unique)
   - Region: Choose closest to your users
   - Block all public access: **Uncheck** (we'll use signed URLs)
   - Create bucket

3. **Create IAM User**
   - Go to IAM Console → Users → Add user
   - User name: `iiitm-insight-s3-user`
   - Access type: Programmatic access
   - Attach policy: `AmazonS3FullAccess` (or create custom policy)
   - Save Access Key ID and Secret Access Key

4. **Update .env:**
   ```env
   USE_S3=true
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
   AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
   AWS_S3_BUCKET=iiitm-insight-uploads
   ```

### Alternative: Google Cloud Storage

**Configuration:**
```env
USE_S3=false
USE_GCS=true
GCS_PROJECT_ID=your-project-id
GCS_BUCKET_NAME=iiitm-insight-uploads
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json
```

---

## 🏃 Running the Application

### Development Mode (with Docker)

```bash
# Start all services
./start-dev.sh

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Development Mode (without Docker)

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

### Production Mode

```bash
# Build frontend
cd client
npm run build

# Start production server
cd ../server
npm start

# Or use Docker
docker-compose -f docker-compose.prod.yml up -d
```

### Accessing the Application

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | Main application |
| Backend API | http://localhost:5000 | REST API |
| API Docs | http://localhost:5000/api-docs | Swagger documentation |
| PostgreSQL | localhost:5432 | Primary database |
| MongoDB | localhost:27017 | Activity logs |
| Redis | localhost:6379 | Cache & sessions |

### Default Admin Account

After running migrations and seeds:

```
Email: admin@iiitm.ac.in
Password: Admin@123
```

⚠️ **Change this immediately in production!**

---

## 🔍 Troubleshooting

### Common Issues

#### 1. Port Already in Use

**Error:** `Port 3000/5000 already in use`

**Solution:**
```bash
# Find and kill process using the port
# Linux/Mac:
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9

# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

#### 2. Database Connection Failed

**Error:** `Unable to connect to PostgreSQL/MongoDB`

**Solutions:**

**Check if database is running:**
```bash
# PostgreSQL
sudo systemctl status postgresql
# Or with Docker
docker ps | grep postgres

# MongoDB
sudo systemctl status mongod
# Or with Docker
docker ps | grep mongodb
```

**Check credentials:**
- Verify `.env` file has correct database credentials
- Ensure database user has proper permissions

**Test connection:**
```bash
# PostgreSQL
psql -h localhost -U admin -d iiitm_insight

# MongoDB
mongosh mongodb://localhost:27017/iiitm_insight
```

#### 3. Email Not Sending

**Error:** `Email configuration error`

**Solutions:**

1. **Gmail App Password:** Make sure you're using App Password, not regular password
2. **Less Secure Apps:** Some providers require enabling "less secure apps"
3. **Check credentials:**
   ```bash
   cd server
   npm run test:email  # If test script exists
   ```

4. **Firewall:** Ensure port 587/465 is not blocked

#### 4. File Upload Fails

**Error:** `File upload failed` or `Permission denied`

**Solutions:**

1. **Check permissions:**
   ```bash
   chmod 755 server/uploads
   ls -la server/uploads
   ```

2. **Check file size limits:**
   - `.env` → `MAX_FILE_SIZE`
   - `client/.env` → `VITE_MAX_FILE_SIZE`

3. **Disk space:**
   ```bash
   df -h
   ```

#### 5. Docker Issues

**Error:** `Cannot connect to Docker daemon`

**Solutions:**
```bash
# Start Docker service
sudo systemctl start docker

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Check Docker status
docker --version
docker ps
```

#### 6. Module Not Found

**Error:** `Cannot find module 'xyz'`

**Solutions:**
```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install

# Or with Docker
docker-compose down
docker-compose build --no-cache
```

#### 7. Migration Errors

**Error:** `Migration failed`

**Solutions:**
```bash
# Reset database (development only)
npm run migrate:undo:all
npm run migrate

# Or manually reset
psql -U admin -d iiitm_insight -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
npm run migrate
```

### Viewing Logs

**Docker:**
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f server
docker-compose logs -f client
docker-compose logs -f postgres
```

**Without Docker:**
```bash
# Backend logs
tail -f server/logs/combined.log
tail -f server/logs/error.log

# Frontend logs
# Check browser console (F12)
```

### Health Check

Create a health check script:

```bash
cd server
node -e "
const axios = require('axios');
axios.get('http://localhost:5000/health')
  .then(res => console.log('✅ Server healthy:', res.data))
  .catch(err => console.error('❌ Server unhealthy:', err.message));
"
```

---

## 🚀 Production Deployment

### Pre-Deployment Checklist

- [ ] Change all default passwords and secrets
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/SSL
- [ ] Configure domain name
- [ ] Set up firewall rules
- [ ] Configure backup strategy
- [ ] Enable monitoring and logging
- [ ] Use production-grade email service (SendGrid/Mailgun)
- [ ] Use S3 or similar for file storage
- [ ] Set up CDN for static assets
- [ ] Configure rate limiting
- [ ] Enable database backups
- [ ] Set up error tracking (Sentry)

### Environment Variables for Production

**Critical Changes:**
```env
NODE_ENV=production
CLIENT_URL=https://your-domain.com

# Strong, unique secrets (minimum 32 characters)
JWT_SECRET=<64-char-random-string>
JWT_REFRESH_SECRET=<64-char-random-string>

# Strong database passwords
POSTGRES_PASSWORD=<strong-random-password>
REDIS_PASSWORD=<strong-random-password>

# Production email service
EMAIL_HOST=smtp.sendgrid.net
EMAIL_USER=apikey
EMAIL_PASSWORD=<your-sendgrid-api-key>

# AWS S3
USE_S3=true
AWS_ACCESS_KEY_ID=<your-key>
AWS_SECRET_ACCESS_KEY=<your-secret>
```

### Generate Strong Secrets

```bash
# Generate JWT secrets
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"

# Generate database password
openssl rand -base64 32
```

### Docker Production Deployment

```bash
# Use production docker-compose file
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Restart services
docker-compose -f docker-compose.prod.yml restart

# Update application
git pull
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d
```

### Backup Strategy

```bash
# Run backup script
./backup.sh

# Schedule automatic backups (cron)
crontab -e
# Add line:
0 2 * * * /path/to/iiitm-insight/backup.sh
```

### Monitoring

**Health Check Endpoint:**
```bash
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-13T10:00:00.000Z",
  "services": {
    "postgres": "connected",
    "mongodb": "connected",
    "redis": "connected"
  }
}
```

---

## 📝 Additional Resources

### Documentation
- [API Documentation](./API_DOCUMENTATION.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Contributing Guidelines](./CONTRIBUTING.md)
- [Security Policy](./SECURITY.md)

### Support
- **Issues:** GitHub Issues
- **Email:** support@iiitm-insight.com
- **Slack:** IIITM Insight Community

### Useful Commands

```bash
# Install dependencies
npm install

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format

# Database migrations
npm run migrate
npm run migrate:undo

# Seed database
npm run seed

# Build for production
npm run build

# View package vulnerabilities
npm audit

# Update packages
npm update
```

---

## ✅ Verification Steps

After setup, verify everything works:

1. **Backend Health Check:**
   ```bash
   curl http://localhost:5000/health
   ```

2. **Frontend Access:**
   - Open browser: http://localhost:3000
   - Should see login/register page

3. **Database Connection:**
   ```bash
   docker-compose exec postgres psql -U admin -d iiitm_insight -c "SELECT 1;"
   ```

4. **Email Test:**
   - Register a new account
   - Check for verification email

5. **File Upload:**
   - Upload a profile picture
   - Upload a note/document

6. **Real-time Features:**
   - Open two browser windows
   - Test chat functionality

---

## 🎉 Success!

If all verification steps pass, your IIITM Insight installation is complete and running!

**Next Steps:**
1. Create an admin account
2. Configure platform settings
3. Invite users to join
4. Monitor logs and performance
5. Set up regular backups

For production deployment, see [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed cloud platform guides.

---

**Last Updated:** January 13, 2025  
**Version:** 1.0.0  
**Maintained By:** IIITM Insight Team

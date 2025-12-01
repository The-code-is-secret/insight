# IIITM Insight - Server

Backend API server for IIITM Insight platform, built with Node.js, Express, PostgreSQL, MongoDB, Redis, and Elasticsearch.

## 🚀 Features

- **RESTful API** with comprehensive endpoints
- **JWT Authentication** with access and refresh tokens
- **Role-Based Access Control** (Student, Moderator, Admin)
- **Multi-Database Architecture** (PostgreSQL, MongoDB, Redis)
- **Full-Text Search** with Elasticsearch
- **File Upload** to AWS S3 or local storage
- **Real-Time Features** with Socket.io
- **Background Jobs** with Bull Queue
- **Rate Limiting** and security middleware
- **Email Notifications** with Nodemailer
- **Comprehensive Logging** with Winston
- **API Documentation** with Swagger (planned)

## 📋 Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 15
- MongoDB >= 6
- Redis >= 7
- Elasticsearch >= 8 (optional, for search features)
- AWS S3 account (optional, for file storage)

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-org/iiitm-insight.git
cd iiitm-insight/server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
NODE_ENV=development
PORT=5000

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=iiitm_insight
POSTGRES_USER=admin
POSTGRES_PASSWORD=password

MONGODB_URI=mongodb://localhost:27017/iiitm_insight
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# AWS S3 (optional)
USE_S3=false
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET=iiitm-insight-files
```

### 4. Set up databases

**PostgreSQL:**
```bash
createdb iiitm_insight
```

**MongoDB:** (automatically connects on startup)

**Redis:** (automatically connects on startup)

### 5. Run database migrations

```bash
npm run migrate
```

### 6. Seed initial data (optional)

```bash
npm run seed
```

## 🚀 Running the Server

### Development mode

```bash
npm run dev
```

Server will start on `http://localhost:5000`

### Production mode

```bash
npm start
```

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api/v1
```

### Authentication Endpoints

- `POST /auth/register` - Register new user
- `POST /auth/verify-email` - Verify email with token
- `POST /auth/login` - User login
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password with token
- `GET /auth/me` - Get current user (protected)
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/logout` - Logout user (protected)

### Other Endpoints

- `/users` - User management
- `/notes` - Academic notes
- `/marketplace` - Marketplace listings
- `/feed` - Community feed
- `/blogs` - Blog posts
- `/reviews` - Professor and course reviews
- `/collaboration` - Study groups and projects
- `/tools` - Student tools (CGPA, attendance, timetable)
- `/utilities` - Events, lost & found, opportunities
- `/search` - Global search
- `/notifications` - User notifications
- `/admin` - Admin panel (admin only)

For detailed API documentation, visit `/api/docs` (Swagger UI - coming soon)

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm test -- --coverage
```

## 📁 Project Structure

```
server/
├── src/
│   ├── config/           # Configuration files
│   ├── models/           # Database models
│   │   ├── postgres/     # Sequelize models
│   │   └── mongodb/      # Mongoose models
│   ├── controllers/      # Request handlers
│   ├── services/         # Business logic
│   ├── middleware/       # Express middleware
│   ├── routes/           # API routes
│   ├── validators/       # Input validation
│   ├── jobs/             # Background jobs
│   ├── websocket/        # Socket.io handlers
│   ├── utils/            # Utility functions
│   ├── app.js            # Express app setup
│   └── server.js         # Server entry point
├── logs/                 # Application logs
├── uploads/              # Uploaded files (local dev)
├── tests/                # Test files
├── .env.example          # Environment variables template
├── package.json
└── README.md
```

## 🔒 Security

- **JWT Authentication** with secure token storage
- **Password Hashing** with bcrypt
- **Rate Limiting** to prevent abuse
- **Helmet** for security headers
- **CORS** configuration
- **Input Validation** with express-validator
- **SQL Injection Prevention** with parameterized queries
- **XSS Protection** with sanitization

## 📊 Monitoring & Logging

- **Winston** for structured logging
- **Morgan** for HTTP request logging
- Health check endpoint: `/health`
- Detailed health check: `/api/health/detailed`

## 🔄 Background Jobs

Background jobs are processed using Bull Queue with Redis:

- Email notifications
- File processing
- Search indexing
- Analytics aggregation
- Scheduled cleanup tasks

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Team

IIITM Insight Development Team

## 📧 Support

For support, email support@iiitm-insight.com or open an issue on GitHub.

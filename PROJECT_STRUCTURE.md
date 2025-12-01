# Project Structure

This document provides a comprehensive overview of the IIITM Insight project structure.

## Directory Tree

```
iiitm-insight/
├── .github/
│   └── workflows/
│       └── ci-cd.yml                 # CI/CD pipeline configuration
├── docker/
│   ├── nginx/
│   │   ├── nginx.conf               # Main Nginx configuration
│   │   ├── client.conf              # Client-specific Nginx config
│   │   └── ssl/                     # SSL certificates directory
│   ├── Dockerfile.server            # Server Docker image
│   ├── Dockerfile.client            # Client Docker image
│   └── .dockerignore                # Docker ignore rules
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # Multi-database configuration
│   │   │   ├── logger.js            # Winston logger setup
│   │   │   ├── constants.js         # Application constants
│   │   │   ├── jwt.js               # JWT utilities
│   │   │   ├── email.js             # Email configuration
│   │   │   ├── elasticsearch.js     # Elasticsearch setup
│   │   │   └── storage.js           # File storage (S3/Local)
│   │   ├── utils/
│   │   │   ├── helpers.js           # Utility functions
│   │   │   ├── errorUtils.js        # Custom error classes
│   │   │   └── validators.js        # Input validators
│   │   ├── middleware/
│   │   │   ├── auth.js              # Authentication middleware
│   │   │   ├── errorHandler.js      # Global error handler
│   │   │   ├── rateLimiter.js       # Rate limiting
│   │   │   ├── fileUpload.js        # File upload handling
│   │   │   ├── validation.js        # Request validation
│   │   │   └── logging.js           # HTTP request logging
│   │   ├── models/
│   │   │   ├── postgres/            # PostgreSQL models
│   │   │   │   ├── User.js          # User model
│   │   │   │   ├── Branch.js        # Branch/Department model
│   │   │   │   ├── Note.js          # Academic notes model
│   │   │   │   └── index.js         # Model associations
│   │   │   └── mongodb/             # MongoDB schemas
│   │   │       ├── ActivityFeed.js  # Activity feed schema
│   │   │       └── ChatMessage.js   # Chat message schema
│   │   ├── services/
│   │   │   └── authService.js       # Authentication business logic
│   │   ├── controllers/
│   │   │   └── authController.js    # Auth request handlers
│   │   ├── routes/
│   │   │   ├── auth.routes.js       # Auth endpoints
│   │   │   └── index.js             # Route aggregator
│   │   ├── websocket/               # WebSocket handlers (planned)
│   │   ├── jobs/                    # Background jobs (planned)
│   │   ├── app.js                   # Express app setup
│   │   └── server.js                # Server entry point
│   ├── tests/
│   │   ├── auth.test.js             # Authentication tests
│   │   └── setup.js                 # Test setup/teardown
│   ├── uploads/                     # Uploaded files (local storage)
│   ├── logs/                        # Application logs
│   ├── .env.example                 # Environment variables template
│   ├── .eslintrc.json               # ESLint configuration
│   ├── .prettierrc.json             # Prettier configuration
│   ├── .gitignore                   # Git ignore rules
│   ├── jest.config.json             # Jest test configuration
│   ├── package.json                 # Node.js dependencies
│   └── README.md                    # Server documentation
├── client/                          # React frontend (to be implemented)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── README.md
├── .env.docker.example              # Docker environment template
├── .gitignore                       # Global git ignore
├── docker-compose.yml               # Docker Compose configuration
├── docker-compose.prod.yml          # Production overrides
├── start-dev.sh                     # Development startup script
├── start-prod.sh                    # Production startup script
├── backup.sh                        # Backup script
├── DEPLOYMENT.md                    # Deployment guide
├── CONTRIBUTING.md                  # Contribution guidelines
├── README.md                        # Project documentation
└── plan.txt                         # Original project plan
```

## Backend Structure Details

### Configuration Layer (`src/config/`)

All application configuration files:

- **database.js** - Manages connections to PostgreSQL, MongoDB, Redis, and includes health checks
- **logger.js** - Winston logger with file and console transports
- **constants.js** - Application-wide constants (roles, statuses, limits)
- **jwt.js** - JWT token generation and verification utilities
- **email.js** - Nodemailer setup with HTML email templates
- **elasticsearch.js** - Elasticsearch client and index initialization
- **storage.js** - Abstraction layer for S3 and local file storage

### Utilities (`src/utils/`)

Reusable utility functions:

- **helpers.js** - Pagination, formatting, string manipulation
- **errorUtils.js** - Custom error classes (ValidationError, NotFoundError, etc.)
- **validators.js** - Common input validation functions

### Middleware Layer (`src/middleware/`)

Express middleware functions:

- **auth.js** - JWT authentication, role-based authorization
- **errorHandler.js** - Global error handling and logging
- **rateLimiter.js** - Redis-backed rate limiting
- **fileUpload.js** - Multer configuration for file uploads
- **validation.js** - Request validation and pagination
- **logging.js** - HTTP request logging with Morgan

### Data Models

#### PostgreSQL Models (`src/models/postgres/`)

Relational data models using Sequelize:

- **User.js** - User authentication and profile data
- **Branch.js** - Academic branches/departments
- **Note.js** - Academic notes and resources

**To be implemented:**
- Subject, Pyq, Syllabus, Book, MarketplaceListing, FeedPost, Blog, Professor, Review, StudyGroup, Event, Opportunity, etc.

#### MongoDB Schemas (`src/models/mongodb/`)

Document-based schemas using Mongoose:

- **ActivityFeed.js** - User activity tracking
- **ChatMessage.js** - Real-time chat messages

**To be implemented:**
- AuditLog, Notification, etc.

### Business Logic (`src/services/`)

Service layer containing business logic:

- **authService.js** - User registration, login, email verification, password reset

**To be implemented:**
- notesService, marketplaceService, feedService, blogService, reviewService, collaborationService, searchService, notificationService, adminService

### Request Handlers (`src/controllers/`)

HTTP request controllers:

- **authController.js** - Auth endpoint handlers

**To be implemented:**
- Controllers for all other modules

### API Routes (`src/routes/`)

API endpoint definitions:

- **auth.routes.js** - Authentication endpoints
- **index.js** - Main router aggregator

**To be implemented:**
- Routes for all modules (notes, marketplace, feed, blogs, reviews, collaboration, tools, utilities, search, notifications, admin)

### Application Entry Points

- **app.js** - Express application setup with middleware
- **server.js** - Server initialization and database connections

## Frontend Structure (Planned)

### React Application (`client/src/`)

```
client/src/
├── components/
│   ├── common/              # Reusable components
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Modal/
│   │   └── Card/
│   ├── layout/              # Layout components
│   │   ├── Header/
│   │   ├── Sidebar/
│   │   └── Footer/
│   └── features/            # Feature-specific components
│       ├── Auth/
│       ├── Notes/
│       ├── Marketplace/
│       └── Feed/
├── pages/                   # Route pages
│   ├── Home/
│   ├── Login/
│   ├── Dashboard/
│   ├── Notes/
│   ├── Marketplace/
│   └── Profile/
├── services/                # API services
│   ├── api.js
│   ├── authService.js
│   ├── notesService.js
│   └── marketplaceService.js
├── hooks/                   # Custom React hooks
│   ├── useAuth.js
│   ├── useAPI.js
│   └── useDebounce.js
├── context/                 # React Context providers
│   ├── AuthContext.js
│   ├── ThemeContext.js
│   └── NotificationContext.js
├── utils/                   # Utility functions
│   ├── validators.js
│   ├── formatters.js
│   └── constants.js
├── styles/                  # Global styles
│   ├── variables.css
│   ├── globals.css
│   └── themes.css
├── App.js                   # Main app component
├── App.css
├── index.js                 # Entry point
└── routes.js                # Route definitions
```

## Docker Structure

### Images

- **iiitm-server** - Node.js backend API
- **iiitm-client** - React frontend
- **postgres:15-alpine** - PostgreSQL database
- **mongo:6** - MongoDB database
- **redis:7-alpine** - Redis cache
- **elasticsearch:8.11.0** - Elasticsearch search engine
- **nginx:alpine** - Reverse proxy and web server

### Volumes

- **postgres_data** - PostgreSQL data persistence
- **mongodb_data** - MongoDB data persistence
- **redis_data** - Redis data persistence
- **elasticsearch_data** - Elasticsearch indices
- **uploads/** - Uploaded files

### Networks

- **iiitm-network** - Bridge network connecting all services

## Configuration Files

### Environment Variables

- `.env` - Local development environment
- `.env.docker.example` - Docker environment template
- `server/.env.example` - Server-specific environment template

### Build Configuration

- `server/package.json` - Backend dependencies and scripts
- `client/package.json` - Frontend dependencies and scripts
- `docker-compose.yml` - Development Docker setup
- `docker-compose.prod.yml` - Production overrides

### Code Quality

- `server/.eslintrc.json` - ESLint rules for backend
- `server/.prettierrc.json` - Prettier formatting rules
- `server/jest.config.json` - Jest testing configuration
- `.github/workflows/ci-cd.yml` - CI/CD pipeline

## Development Workflow

### 1. Local Development

```bash
# Start all services
./start-dev.sh

# Or manually with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f server
```

### 2. Testing

```bash
# Backend tests
cd server
npm test

# Test coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### 3. Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### 4. Database Migrations

```bash
# Run migrations
docker-compose exec server npm run migrate

# Rollback migration
docker-compose exec server npm run migrate:undo

# Seed database
docker-compose exec server npm run seed
```

## Production Deployment

### Using Docker Compose

```bash
# Start production environment
./start-prod.sh

# Or manually
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Using CI/CD Pipeline

1. Push to `main` branch
2. GitHub Actions runs tests
3. Builds Docker images
4. Pushes to Docker Hub
5. Deploys to production server

## Backup and Monitoring

### Backup

```bash
# Create backup
./backup.sh

# Manual PostgreSQL backup
docker-compose exec postgres pg_dump -U admin iiitm_insight > backup.sql
```

### Monitoring

- Application logs: `docker-compose logs -f`
- Health checks: `http://localhost:5000/health`
- Database status: `docker-compose ps`

## Key Design Patterns

### 1. Layered Architecture

```
Request → Routes → Controllers → Services → Models → Database
```

### 2. Middleware Chain

```
Request → Rate Limiter → Auth → Validation → Controller → Response
```

### 3. Error Handling

```
Controller → Service → throws Error → Error Middleware → Response
```

### 4. Authentication Flow

```
Login → Verify Credentials → Generate JWT → Store Session → Return Tokens
```

## Technology Stack Summary

**Backend:**
- Node.js 18+ with Express.js
- PostgreSQL 15+ (relational data)
- MongoDB 6+ (documents)
- Redis 7+ (caching, sessions)
- Elasticsearch 8+ (search)

**Frontend:**
- React 18+ with Hooks
- React Router for routing
- Axios for API calls
- Context API for state management

**DevOps:**
- Docker & Docker Compose
- Nginx reverse proxy
- GitHub Actions CI/CD
- AWS S3 for file storage

**Security:**
- JWT authentication
- Bcrypt password hashing
- Helmet.js security headers
- Rate limiting with Redis
- Input validation
- CORS configuration

## Next Steps

1. ✅ Backend foundation complete
2. 🔄 Implement remaining backend modules
3. 📋 Create frontend application
4. 🧪 Add comprehensive tests
5. 📚 Complete API documentation
6. 🚀 Production deployment
7. 📊 Monitoring and analytics

For more information, see:
- [README.md](../README.md) - Project overview
- [server/README.md](../server/README.md) - Server documentation
- [DEPLOYMENT.md](../DEPLOYMENT.md) - Deployment guide
- [CONTRIBUTING.md](../CONTRIBUTING.md) - Contribution guidelines

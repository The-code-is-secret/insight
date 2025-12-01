#!/bin/bash
# Production environment startup script

echo "🚀 Starting IIITM Insight Production Environment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create it first."
    exit 1
fi

# Verify NODE_ENV is set to production
if ! grep -q "NODE_ENV=production" .env; then
    echo "⚠️  Warning: NODE_ENV is not set to production in .env"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Create backup directory
echo "📁 Creating backup directory..."
mkdir -p backups

# Backup existing data if containers are running
if docker-compose ps | grep -q "Up"; then
    echo "💾 Creating backup of existing data..."
    timestamp=$(date +%Y%m%d_%H%M%S)
    docker-compose exec postgres pg_dump -U admin iiitm_insight > "backups/postgres_backup_$timestamp.sql"
    echo "Backup saved to: backups/postgres_backup_$timestamp.sql"
fi

# Pull latest images
echo "📥 Pulling latest images..."
docker-compose pull

# Build production images
echo "🔨 Building production images..."
docker-compose build --no-cache

# Stop existing containers
echo "⏸️  Stopping existing containers..."
docker-compose down

# Start production services
echo "🐳 Starting production containers..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 15

# Check service health
echo "🏥 Checking service health..."
docker-compose ps

# Run database migrations
echo "📊 Running database migrations..."
docker-compose exec -T server npm run migrate

# Display status
echo ""
echo "✅ IIITM Insight Production Environment is running!"
echo ""
echo "🔐 Security Checklist:"
echo "   [ ] Changed default passwords"
echo "   [ ] Generated strong JWT secrets"
echo "   [ ] Configured SSL/TLS"
echo "   [ ] Enabled firewall"
echo "   [ ] Configured proper CORS"
echo "   [ ] Set up monitoring"
echo "   [ ] Configured backups"
echo ""
echo "📋 Useful Commands:"
echo "   View logs:       docker-compose logs -f"
echo "   Stop services:   docker-compose down"
echo "   Backup DB:       docker-compose exec postgres pg_dump -U admin iiitm_insight > backup.sql"
echo ""

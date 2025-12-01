# IIITM Insight - Deployment Guide

Complete guide for deploying IIITM Insight using Docker, Docker Compose, and various cloud platforms.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Docker Deployment](#docker-deployment)
- [Production Deployment](#production-deployment)
- [Cloud Platform Guides](#cloud-platform-guides)
- [Environment Configuration](#environment-configuration)
- [SSL/TLS Setup](#ssltls-setup)
- [Monitoring and Logs](#monitoring-and-logs)
- [Backup and Recovery](#backup-and-recovery)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- Docker Engine 20.10+ and Docker Compose 2.0+
- Git 2.30+
- Node.js 18+ (for local development)
- 4GB RAM minimum (8GB recommended)
- 20GB disk space

### Installation

**Ubuntu/Debian:**
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt-get update
sudo apt-get install docker-compose-plugin

# Add user to docker group
sudo usermod -aG docker $USER
```

**macOS:**
```bash
# Install Docker Desktop
brew install --cask docker
```

**Windows:**
- Download and install Docker Desktop from https://www.docker.com/products/docker-desktop

## Docker Deployment

### Development Environment

1. **Clone the repository:**
```bash
git clone <repository-url>
cd iiitm-insight
```

2. **Configure environment:**
```bash
cp .env.docker.example .env
# Edit .env with your configuration
nano .env
```

3. **Start all services:**
```bash
docker-compose up -d
```

4. **View logs:**
```bash
docker-compose logs -f
```

5. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health: http://localhost:5000/health

### Production Environment

1. **Build production images:**
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build
```

2. **Start production services:**
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

3. **Initialize database:**
```bash
# Run migrations
docker-compose exec server npm run migrate

# Seed initial data
docker-compose exec server npm run seed
```

### Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart a service
docker-compose restart server

# View logs
docker-compose logs -f server

# Execute command in container
docker-compose exec server npm run migrate

# Remove all containers and volumes
docker-compose down -v

# Rebuild specific service
docker-compose build --no-cache server
```

## Production Deployment

### Security Checklist

- [ ] Change all default passwords
- [ ] Generate strong JWT secrets
- [ ] Configure SSL/TLS certificates
- [ ] Enable firewall rules
- [ ] Set up rate limiting
- [ ] Configure CORS properly
- [ ] Enable security headers
- [ ] Set NODE_ENV=production
- [ ] Disable debug logging
- [ ] Regular security updates

### Environment Variables

Create a `.env.production` file:

```bash
NODE_ENV=production
CLIENT_URL=https://your-domain.com

# Strong JWT secrets (generate with: openssl rand -base64 64)
JWT_SECRET=<generate-secure-random-string>
JWT_REFRESH_SECRET=<generate-secure-random-string>

# Database credentials
POSTGRES_PASSWORD=<strong-password>
REDIS_PASSWORD=<strong-password>

# Email configuration
EMAIL_HOST=smtp.your-provider.com
EMAIL_USER=your-email@domain.com
EMAIL_PASSWORD=<app-specific-password>

# AWS S3 (recommended for production)
USE_S3=true
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=<your-key>
AWS_SECRET_ACCESS_KEY=<your-secret>
AWS_S3_BUCKET=your-bucket-name
```

### Nginx Production Configuration

Update `docker/nginx/nginx.conf` for production:

1. **Enable SSL:**
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    # ... rest of configuration
}
```

2. **HTTP to HTTPS redirect:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

## Cloud Platform Guides

### AWS Deployment

#### Using EC2 and RDS

1. **Launch EC2 instance:**
```bash
# Ubuntu 22.04 LTS, t3.medium or larger
# Security groups: 80, 443, 22
```

2. **Install Docker:**
```bash
ssh -i key.pem ubuntu@ec2-instance
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu
```

3. **Use managed services:**
- RDS PostgreSQL instead of Docker postgres
- ElastiCache Redis instead of Docker redis
- DocumentDB (MongoDB compatible)
- OpenSearch (Elasticsearch compatible)

4. **Update docker-compose for AWS:**
```yaml
services:
  server:
    environment:
      POSTGRES_HOST: your-rds-endpoint.rds.amazonaws.com
      REDIS_HOST: your-elasticache.cache.amazonaws.com
      MONGODB_URI: mongodb://your-documentdb:27017/iiitm_insight
```

#### Using ECS (Elastic Container Service)

1. **Push images to ECR:**
```bash
aws ecr create-repository --repository-name iiitm-server
aws ecr create-repository --repository-name iiitm-client

docker tag iiitm-server:latest <account-id>.dkr.ecr.<region>.amazonaws.com/iiitm-server:latest
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/iiitm-server:latest
```

2. **Create ECS task definitions and services**
3. **Configure Application Load Balancer**
4. **Set up Auto Scaling**

### Digital Ocean

1. **Create Droplet:**
- Ubuntu 22.04
- 4GB RAM minimum
- Enable monitoring

2. **Deploy using Docker Compose:**
```bash
# Follow development deployment steps
```

3. **Configure managed databases:**
- Use DO Managed PostgreSQL
- Use DO Managed Redis
- Use DO Spaces for file storage

### Heroku

1. **Create apps:**
```bash
heroku create iiitm-insight-api
heroku create iiitm-insight-web
```

2. **Add buildpacks:**
```bash
heroku buildpacks:add heroku/nodejs
```

3. **Configure add-ons:**
```bash
heroku addons:create heroku-postgresql:standard-0
heroku addons:create heroku-redis:premium-0
```

4. **Deploy:**
```bash
git push heroku main
```

### Google Cloud Platform

#### Using Cloud Run

1. **Build and push images:**
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/iiitm-server
gcloud builds submit --tag gcr.io/PROJECT_ID/iiitm-client
```

2. **Deploy services:**
```bash
gcloud run deploy iiitm-server \
  --image gcr.io/PROJECT_ID/iiitm-server \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

3. **Use managed services:**
- Cloud SQL for PostgreSQL
- Memorystore for Redis
- Cloud Storage for files

## SSL/TLS Setup

### Using Let's Encrypt (Free)

1. **Install Certbot:**
```bash
sudo apt-get install certbot python3-certbot-nginx
```

2. **Obtain certificate:**
```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

3. **Auto-renewal:**
```bash
sudo certbot renew --dry-run
```

### Using Custom Certificate

1. **Place certificates:**
```bash
mkdir -p docker/nginx/ssl
cp your-cert.pem docker/nginx/ssl/cert.pem
cp your-key.pem docker/nginx/ssl/key.pem
```

2. **Update nginx configuration** (see Production Configuration above)

## Monitoring and Logs

### Application Logs

```bash
# View all logs
docker-compose logs -f

# View specific service
docker-compose logs -f server

# Last 100 lines
docker-compose logs --tail=100 server

# Save logs to file
docker-compose logs > app-logs.txt
```

### Health Checks

```bash
# API health
curl http://localhost:5000/health

# Detailed health
curl http://localhost:5000/api/health/detailed

# Database connection
docker-compose exec postgres pg_isready
```

### Monitoring Tools

**Recommended Setup:**
- **Prometheus** for metrics collection
- **Grafana** for visualization
- **Loki** for log aggregation
- **PM2** for process monitoring (if not using Docker)

Add to `docker-compose.yml`:
```yaml
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

## Backup and Recovery

### PostgreSQL Backup

```bash
# Backup
docker-compose exec postgres pg_dump -U admin iiitm_insight > backup.sql

# Restore
docker-compose exec -T postgres psql -U admin iiitm_insight < backup.sql

# Automated daily backups
0 2 * * * docker-compose exec postgres pg_dump -U admin iiitm_insight > /backups/iiitm_$(date +\%Y\%m\%d).sql
```

### MongoDB Backup

```bash
# Backup
docker-compose exec mongodb mongodump --out=/backup

# Restore
docker-compose exec mongodb mongorestore /backup
```

### Volume Backup

```bash
# Backup volumes
docker run --rm \
  -v iiitm-insight_postgres_data:/data \
  -v $(pwd):/backup \
  ubuntu tar czf /backup/postgres-backup.tar.gz /data

# Restore volumes
docker run --rm \
  -v iiitm-insight_postgres_data:/data \
  -v $(pwd):/backup \
  ubuntu tar xzf /backup/postgres-backup.tar.gz -C /
```

### S3 Backup Strategy

For production, configure automated backups to S3:
```bash
aws s3 sync /backups s3://your-backup-bucket/iiitm-insight/
```

## Troubleshooting

### Common Issues

**1. Container won't start:**
```bash
# Check logs
docker-compose logs service-name

# Check container status
docker ps -a

# Rebuild container
docker-compose build --no-cache service-name
```

**2. Database connection failed:**
```bash
# Test PostgreSQL connection
docker-compose exec postgres psql -U admin -d iiitm_insight

# Check if service is ready
docker-compose ps
```

**3. Port already in use:**
```bash
# Find process using port
sudo lsof -i :5000

# Kill process
kill -9 <PID>

# Or change port in .env
```

**4. Out of disk space:**
```bash
# Clean Docker system
docker system prune -a --volumes

# Check disk usage
df -h
docker system df
```

**5. Memory issues:**
```bash
# Increase Docker memory (Docker Desktop)
# Settings -> Resources -> Memory

# Check container memory
docker stats
```

### Performance Optimization

1. **Enable Redis caching**
2. **Configure Nginx caching:**
```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m;
```

3. **Database connection pooling** (already configured in code)
4. **CDN for static assets** (CloudFlare, AWS CloudFront)
5. **Horizontal scaling with load balancer**

### Support

For issues and support:
- Check logs first: `docker-compose logs -f`
- Review [README.md](../README.md)
- Check [Server Documentation](../server/README.md)
- Open an issue on GitHub

## Security Updates

### Regular Maintenance

```bash
# Update Docker images
docker-compose pull

# Update dependencies
docker-compose exec server npm update
docker-compose exec client npm update

# Rebuild with updates
docker-compose build --no-cache
docker-compose up -d
```

### Security Scanning

```bash
# Scan images for vulnerabilities
docker scan iiitm-server:latest
docker scan iiitm-client:latest

# Update base images regularly
docker pull node:18-alpine
docker pull postgres:15-alpine
```

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Reference](https://docs.docker.com/compose/compose-file/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [PostgreSQL Docker](https://hub.docker.com/_/postgres)
- [MongoDB Docker](https://hub.docker.com/_/mongo)

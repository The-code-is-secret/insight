#!/bin/bash
# Backup script for IIITM Insight

echo "💾 Starting backup process..."

# Create backup directory with timestamp
timestamp=$(date +%Y%m%d_%H%M%S)
backup_dir="backups/backup_$timestamp"
mkdir -p "$backup_dir"

echo "📁 Backup directory: $backup_dir"

# Backup PostgreSQL
echo "📊 Backing up PostgreSQL..."
docker-compose exec -T postgres pg_dump -U admin iiitm_insight > "$backup_dir/postgres.sql"

# Backup MongoDB
echo "📄 Backing up MongoDB..."
docker-compose exec -T mongodb mongodump --archive > "$backup_dir/mongodb.archive"

# Backup Redis (if needed)
echo "🔴 Backing up Redis..."
docker-compose exec -T redis redis-cli --rdb "$backup_dir/redis.rdb" || echo "Redis backup skipped"

# Backup uploaded files
echo "📎 Backing up uploaded files..."
if [ -d "server/uploads" ]; then
    tar -czf "$backup_dir/uploads.tar.gz" server/uploads
fi

# Backup environment configuration
echo "⚙️  Backing up configuration..."
cp .env "$backup_dir/.env.backup" 2>/dev/null || echo "No .env file found"

# Create backup manifest
cat > "$backup_dir/manifest.txt" << EOF
IIITM Insight Backup
====================
Date: $(date)
Timestamp: $timestamp

Contents:
- postgres.sql: PostgreSQL database dump
- mongodb.archive: MongoDB database dump
- redis.rdb: Redis snapshot (if available)
- uploads.tar.gz: Uploaded files
- .env.backup: Environment configuration

To restore:
1. Stop services: docker-compose down
2. Restore PostgreSQL: docker-compose exec -T postgres psql -U admin iiitm_insight < postgres.sql
3. Restore MongoDB: docker-compose exec -T mongodb mongorestore --archive < mongodb.archive
4. Restore uploads: tar -xzf uploads.tar.gz
5. Start services: docker-compose up -d
EOF

# Calculate backup size
backup_size=$(du -sh "$backup_dir" | cut -f1)
echo ""
echo "✅ Backup completed successfully!"
echo "📦 Backup size: $backup_size"
echo "📍 Location: $backup_dir"
echo ""
echo "To restore this backup, see: $backup_dir/manifest.txt"

# Optional: Compress entire backup
read -p "Compress backup directory? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🗜️  Compressing backup..."
    tar -czf "backups/backup_$timestamp.tar.gz" -C backups "backup_$timestamp"
    rm -rf "$backup_dir"
    echo "✅ Backup compressed: backups/backup_$timestamp.tar.gz"
fi

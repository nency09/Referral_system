# Production Deployment Guide

## Prerequisites

- Node.js 16+ installed
- MongoDB Atlas account or MongoDB server
- Redis server (optional but recommended)
- Domain name with SSL certificate
- Server (AWS EC2, DigitalOcean, Heroku, etc.)

---

## 1. Environment Setup

### Create Production .env File

```env
# Server Configuration
NODE_ENV=production
PORT=5000

# Database - Use MongoDB Atlas for production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/referral_system?retryWrites=true&w=majority

# JWT Configuration - Use strong random secret
JWT_SECRET=your_super_strong_random_secret_key_min_32_characters
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Redis Configuration (Recommended for production)
REDIS_HOST=your-redis-host.com
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# Referral Configuration
REFERRAL_CODE_LENGTH=8
REFERRAL_CODE_PREFIX=REF
SIGNUP_REWARD=0
PURCHASE_REWARD=200
REFERRER_REWARD=200

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Frontend URL
FRONTEND_URL=https://yourapp.com

# Security
BCRYPT_ROUNDS=12
```

---

## 2. MongoDB Atlas Setup

### Step 1: Create Cluster
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (Free tier available)
3. Choose your cloud provider and region

### Step 2: Create Database User
1. Database Access → Add New Database User
2. Set username and password
3. Grant read/write permissions

### Step 3: Whitelist IP Addresses
1. Network Access → Add IP Address
2. For production: Add your server's IP
3. For development: Add `0.0.0.0/0` (allow from anywhere)

### Step 4: Get Connection String
1. Clusters → Connect → Connect your application
2. Copy the connection string
3. Replace `<password>` with your database password
4. Add to `.env` as `MONGODB_URI`

---

## 3. Redis Setup

### Option 1: Redis Cloud (Recommended)
1. Go to [Redis Cloud](https://redis.com/try-free/)
2. Create a free database
3. Get connection details (host, port, password)
4. Add to `.env`

### Option 2: Self-hosted Redis
```bash
# Install Redis
sudo apt-get update
sudo apt-get install redis-server

# Start Redis
sudo systemctl start redis
sudo systemctl enable redis

# Configure Redis password
sudo nano /etc/redis/redis.conf
# Uncomment and set: requirepass your_password

# Restart Redis
sudo systemctl restart redis
```

---

## 4. Server Setup (Ubuntu/Debian)

### Install Node.js
```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### Install PM2 (Process Manager)
```bash
npm install -g pm2
```

### Clone and Setup Application
```bash
# Clone repository
git clone <your-repo-url>
cd referral-system

# Install dependencies
npm install --production

# Create .env file
nano .env
# Paste production environment variables

# Test the application
npm start
```

---

## 5. PM2 Configuration

### Create PM2 Ecosystem File

```bash
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'referral-system',
    script: './src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    autorestart: true,
    watch: false,
  }]
};
```

### Start Application with PM2
```bash
# Create logs directory
mkdir logs

# Start application
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
# Follow the instructions shown

# Monitor application
pm2 monit

# View logs
pm2 logs

# Restart application
pm2 restart referral-system

# Stop application
pm2 stop referral-system
```

---

## 6. Nginx Setup (Reverse Proxy)

### Install Nginx
```bash
sudo apt-get update
sudo apt-get install nginx
```

### Configure Nginx
```bash
sudo nano /etc/nginx/sites-available/referral-system
```

```nginx
server {
    listen 80;
    server_name api.yourapp.com;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req zone=api_limit burst=20 nodelay;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

### Enable Site
```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/referral-system /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## 7. SSL Certificate (Let's Encrypt)

### Install Certbot
```bash
sudo apt-get install certbot python3-certbot-nginx
```

### Obtain SSL Certificate
```bash
sudo certbot --nginx -d api.yourapp.com

# Follow the prompts
# Choose option 2 to redirect HTTP to HTTPS
```

### Auto-renewal
```bash
# Test renewal
sudo certbot renew --dry-run

# Certbot automatically sets up a cron job for renewal
```

---

## 8. Firewall Configuration

```bash
# Allow SSH
sudo ufw allow ssh

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

---

## 9. Monitoring & Logging

### Setup Log Rotation
```bash
sudo nano /etc/logrotate.d/referral-system
```

```
/home/ubuntu/referral-system/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 ubuntu ubuntu
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

### Monitor with PM2
```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs referral-system

# View specific log
pm2 logs referral-system --lines 100
```

---

## 10. Database Backup

### MongoDB Atlas Automated Backups
- MongoDB Atlas provides automatic backups
- Configure in Atlas dashboard: Backup → Configure

### Manual Backup Script
```bash
nano backup.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/ubuntu/backups"
MONGODB_URI="your_mongodb_uri"

mkdir -p $BACKUP_DIR

mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR/backup_$DATE"

# Keep only last 7 days of backups
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} +

echo "Backup completed: backup_$DATE"
```

```bash
chmod +x backup.sh

# Add to crontab for daily backups
crontab -e
# Add: 0 2 * * * /home/ubuntu/backup.sh
```

---

## 11. Performance Optimization

### Enable Gzip Compression in Nginx
```nginx
# Add to /etc/nginx/nginx.conf
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss;
```

### Node.js Cluster Mode
Already configured in PM2 ecosystem file with `instances: 'max'`

### Database Indexing
Indexes are already defined in models. Verify in MongoDB:
```javascript
// Connect to MongoDB and run:
db.users.getIndexes()
db.referrals.getIndexes()
db.rewards.getIndexes()
```

---

## 12. Health Checks

### Setup Health Check Endpoint
Already available at: `GET /health`

### Monitor with Uptime Robot
1. Go to [UptimeRobot](https://uptimerobot.com/)
2. Add new monitor
3. URL: `https://api.yourapp.com/health`
4. Set check interval (5 minutes)

---

## 13. CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Deploy to server
      uses: appleboy/ssh-action@master
      with:
        host: ${{ secrets.SERVER_HOST }}
        username: ${{ secrets.SERVER_USER }}
        key: ${{ secrets.SSH_PRIVATE_KEY }}
        script: |
          cd /home/ubuntu/referral-system
          git pull origin main
          npm install --production
          pm2 restart referral-system
```

---

## 14. Security Checklist

- ✅ Use HTTPS (SSL certificate)
- ✅ Strong JWT secret (min 32 characters)
- ✅ MongoDB authentication enabled
- ✅ Redis password protected
- ✅ Firewall configured
- ✅ Rate limiting enabled
- ✅ Input validation and sanitization
- ✅ Environment variables secured
- ✅ Regular security updates
- ✅ Backup strategy in place

---

## 15. Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Redis instance configured
- [ ] Server provisioned
- [ ] Node.js and PM2 installed
- [ ] Application code deployed
- [ ] Environment variables configured
- [ ] PM2 process running
- [ ] Nginx configured
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] Database indexes created
- [ ] Backup script configured
- [ ] Monitoring setup
- [ ] Health checks configured
- [ ] DNS records updated

---

## 16. Post-Deployment Testing

```bash
# Test health endpoint
curl https://api.yourapp.com/health

# Test registration
curl -X POST https://api.yourapp.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Test referral validation
curl -X POST https://api.yourapp.com/api/referral/validate \
  -H "Content-Type: application/json" \
  -d '{"referralCode":"TEST1234"}'
```

---

## 17. Troubleshooting

### Application won't start
```bash
# Check PM2 logs
pm2 logs referral-system

# Check if port is in use
sudo lsof -i :5000

# Check environment variables
pm2 env 0
```

### Database connection issues
```bash
# Test MongoDB connection
mongo "your_mongodb_uri"

# Check network access in MongoDB Atlas
```

### High memory usage
```bash
# Check memory
free -h

# Restart PM2
pm2 restart referral-system
```

---

## 18. Scaling Strategies

### Horizontal Scaling
1. Deploy multiple instances behind load balancer
2. Use Redis for session management
3. Use MongoDB replica set

### Vertical Scaling
1. Upgrade server resources (CPU, RAM)
2. Optimize database queries
3. Implement caching

---

**Your referral system is now production-ready! 🚀**

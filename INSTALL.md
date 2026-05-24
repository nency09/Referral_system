# Installation Guide

Complete step-by-step installation guide for the Referral System.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v5 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)
- **npm** or **yarn** (comes with Node.js)

### Check Installations

```bash
node --version    # Should show v16.x.x or higher
npm --version     # Should show 8.x.x or higher
mongo --version   # Should show v5.x.x or higher
```

---

## 🚀 Installation Methods

### Method 1: Interactive Setup (Recommended)

This is the easiest way to get started.

```bash
# 1. Clone or download the project
cd referral-system

# 2. Install dependencies
npm install

# 3. Run interactive setup
npm run setup

# 4. Start the server
npm run dev
```

The setup wizard will guide you through configuration.

---

### Method 2: Manual Setup

If you prefer manual configuration:

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env

# 3. Edit .env file with your settings
nano .env  # or use any text editor

# 4. Start the server
npm run dev
```

---

### Method 3: Quick Start (Development)

For quick testing with default settings:

```bash
# 1. Install dependencies
npm install

# 2. Use the provided .env file (already configured for local development)
# No changes needed if using local MongoDB

# 3. Start MongoDB
mongod

# 4. Start the server
npm run dev
```

---

## 🔧 Configuration

### Required Environment Variables

Edit `.env` file with these minimum required settings:

```env
# Server
NODE_ENV=development
PORT=5000

# Database (choose one)
# Option 1: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/referral_system

# Option 2: MongoDB Atlas (cloud)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/referral_system

# Security
JWT_SECRET=your_super_secret_key_min_32_characters_long

# Frontend
FRONTEND_URL=http://localhost:3000
```

### Optional Configuration

```env
# Redis (for caching - optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Rewards
SIGNUP_REWARD=0
PURCHASE_REWARD=200
REFERRER_REWARD=200

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## 🗄️ Database Setup

### Option 1: Local MongoDB

```bash
# Install MongoDB (Ubuntu/Debian)
sudo apt-get update
sudo apt-get install -y mongodb

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify MongoDB is running
sudo systemctl status mongod
```

```bash
# Install MongoDB (macOS with Homebrew)
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

```bash
# Install MongoDB (Windows)
# Download installer from: https://www.mongodb.com/try/download/community
# Run installer and follow instructions
# MongoDB will start automatically as a service
```

### Option 2: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier available)
4. Create a database user
5. Whitelist your IP address
6. Get connection string
7. Update `MONGODB_URI` in `.env`

---

## ⚡ Redis Setup (Optional)

Redis is optional but recommended for production.

### Local Redis

```bash
# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis
sudo systemctl enable redis

# macOS
brew install redis
brew services start redis

# Windows
# Download from: https://github.com/microsoftarchive/redis/releases
# Or use Docker: docker run -d -p 6379:6379 redis
```

### Redis Cloud

1. Go to [Redis Cloud](https://redis.com/try-free/)
2. Create free database
3. Get connection details
4. Update `.env` with Redis credentials

---

## 📦 Install Dependencies

```bash
# Using npm
npm install

# Using yarn
yarn install

# Production dependencies only
npm install --production
```

### Dependencies Installed

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting
- **express-validator** - Input validation
- **cors** - CORS handling
- **dotenv** - Environment variables
- **redis** - Caching (optional)
- **nanoid** - Unique ID generation

---

## 🧪 Verify Installation

### 1. Start the Server

```bash
npm run dev
```

You should see:
```
MongoDB Connected: localhost
Server running in development mode on port 5000
```

### 2. Test Health Endpoint

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-05-23T10:30:00.000Z"
}
```

### 3. Run API Tests

```bash
npm run test-api
```

This will test all major endpoints automatically.

---

## 🎯 First API Call

### Register a User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

Expected response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "name": "John Doe",
    "email": "john@example.com",
    "referralCode": "JOHND5X7K2",
    "referralLink": "http://localhost:3000/signup?ref=JOHND5X7K2"
  }
}
```

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows
```

### MongoDB Connection Error

```bash
# Check if MongoDB is running
sudo systemctl status mongod  # Linux
brew services list  # macOS

# Check MongoDB logs
tail -f /var/log/mongodb/mongod.log  # Linux
tail -f /usr/local/var/log/mongodb/mongo.log  # macOS
```

### Module Not Found

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Permission Denied

```bash
# Fix npm permissions (Linux/macOS)
sudo chown -R $USER:$USER ~/.npm
sudo chown -R $USER:$USER node_modules
```

---

## 📚 Next Steps

After successful installation:

1. **Read the documentation**
   - `README.md` - Project overview
   - `QUICKSTART.md` - Quick start guide
   - `POSTMAN_COLLECTION.md` - API reference

2. **Test the API**
   - Use Postman or curl
   - Import examples from `POSTMAN_COLLECTION.md`

3. **Customize configuration**
   - Adjust reward amounts
   - Configure rate limits
   - Set up Redis caching

4. **Deploy to production**
   - Follow `DEPLOYMENT.md`
   - Set up MongoDB Atlas
   - Configure SSL/HTTPS

---

## 🔒 Security Checklist

Before going to production:

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Use MongoDB Atlas or secure MongoDB instance
- [ ] Enable Redis for session management
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS properly
- [ ] Set up SSL/HTTPS
- [ ] Enable firewall
- [ ] Set up monitoring
- [ ] Configure backups

---

## 💡 Tips

- Use **nodemon** for development (auto-restart on changes)
- Use **PM2** for production (process management)
- Use **MongoDB Compass** for database visualization
- Use **Postman** for API testing
- Enable **Redis** for better performance
- Set up **logging** for debugging

---

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review the documentation
3. Check existing issues on GitHub
4. Create a new issue with details

---

## ✅ Installation Complete!

Your referral system is now installed and ready to use! 🎉

Start the server:
```bash
npm run dev
```

Test the API:
```bash
npm run test-api
```

Happy coding! 🚀

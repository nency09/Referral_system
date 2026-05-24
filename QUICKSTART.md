# Quick Start Guide

Get your referral system up and running in 5 minutes!

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# Minimum required:
# - MONGODB_URI
# - JWT_SECRET
# - FRONTEND_URL
```

### 3. Start MongoDB
```bash
# Make sure MongoDB is running locally
mongod

# Or use MongoDB Atlas (cloud)
# Get connection string from: https://cloud.mongodb.com
```

### 4. Run the Application
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### 5. Test the API
```bash
# Health check
curl http://localhost:5000/health

# Should return: {"success":true,"message":"Server is running"}
```

---

## 📝 First Steps

### Create Your First User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "referralCode": "JOHND5X7K2",
    "referralLink": "http://localhost:3000/signup?ref=JOHND5X7K2"
  }
}
```

### Get Referral Code

```bash
# Save the token from registration
TOKEN="your_token_here"

curl http://localhost:5000/api/referral/my-code \
  -H "Authorization: Bearer $TOKEN"
```

### Register with Referral Code

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "password": "password123",
    "referralCode": "JOHND5X7K2"
  }'
```

### Check Referral Dashboard

```bash
curl http://localhost:5000/api/referral/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🎯 Key Features

✅ **Unique Referral Codes**: Auto-generated (e.g., RUTVI1234)
✅ **Fraud Prevention**: Multi-layer detection system
✅ **Reward System**: Automatic reward distribution
✅ **Admin Dashboard**: Complete management interface
✅ **Analytics**: Real-time tracking and leaderboard
✅ **Security**: JWT auth, rate limiting, input validation

---

## 📚 Documentation

- **README.md** - Complete project overview
- **POSTMAN_COLLECTION.md** - All API endpoints with examples
- **EXAMPLES.md** - Real-world usage examples
- **ARCHITECTURE.md** - System design and architecture
- **DEPLOYMENT.md** - Production deployment guide

---

## 🔧 Configuration

### Minimum .env Configuration

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/referral_system
JWT_SECRET=your_secret_key_min_32_characters
FRONTEND_URL=http://localhost:3000
```

### Reward Configuration

```env
SIGNUP_REWARD=0           # No reward on signup
PURCHASE_REWARD=200       # ₹200 on first purchase
REFERRER_REWARD=200       # ₹200 for referrer
```

---

## 📡 API Endpoints Overview

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Referral
- `GET /api/referral/my-code` - Get my referral code
- `GET /api/referral/dashboard` - Get dashboard
- `POST /api/referral/validate` - Validate code
- `POST /api/referral/apply` - Apply code
- `GET /api/referral/leaderboard` - Get leaderboard

### Admin
- `GET /api/admin/referrals` - Get all referrals
- `GET /api/admin/analytics` - Get analytics
- `PATCH /api/admin/referral/:id` - Update referral

---

## 🛠️ Development Tools

### View Logs
```bash
# If using PM2
pm2 logs

# If using npm run dev
# Logs appear in console
```

### Database Access
```bash
# Connect to MongoDB
mongo mongodb://localhost:27017/referral_system

# View users
db.users.find().pretty()

# View referrals
db.referrals.find().pretty()
```

### Test Endpoints
Import `POSTMAN_COLLECTION.md` into Postman for ready-to-use API tests.

---

## 🐛 Troubleshooting

### Port already in use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### MongoDB connection error
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

### Module not found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## 🎓 Next Steps

1. **Create Admin User**: Manually set `role: "admin"` in MongoDB
2. **Test Fraud Prevention**: Try self-referral, same IP, etc.
3. **Customize Rewards**: Adjust reward amounts in `.env`
4. **Add Email Service**: Integrate SendGrid/Mailgun
5. **Deploy to Production**: Follow `DEPLOYMENT.md`

---

## 💡 Pro Tips

- Use **MongoDB Compass** for visual database management
- Use **Postman** for API testing
- Enable **Redis** for better performance
- Set up **monitoring** with PM2 or New Relic
- Implement **email notifications** for rewards

---

## 📞 Support

For detailed documentation, see:
- API Examples: `POSTMAN_COLLECTION.md`
- Architecture: `ARCHITECTURE.md`
- Deployment: `DEPLOYMENT.md`

---

**Happy coding! 🚀**

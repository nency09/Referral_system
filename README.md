# Production-Ready Referral System

A scalable, secure referral system built with Node.js, Express.js, MongoDB, and JWT authentication.

## 🚀 Features

- **Unique Referral Codes**: Auto-generated unique codes (e.g., RUTVI1234, USERX7821)
- **Referral Tracking**: Complete tracking from signup to reward
- **Fraud Prevention**: Multi-layer fraud detection system
- **Reward System**: Flexible reward types (Cash, Wallet, Discount, Points)
- **Admin Dashboard**: Comprehensive admin management
- **Analytics**: Real-time referral analytics and leaderboard
- **Security**: JWT auth, rate limiting, input sanitization
- **Scalable Architecture**: Clean, modular, production-ready code

## 📋 Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Caching**: Redis (optional)
- **Security**: Helmet, bcrypt, express-rate-limit, mongo-sanitize
- **Validation**: express-validator

## 📁 Project Structure

```
src/
├── config/
│   ├── database.js          # MongoDB connection
│   └── redis.js             # Redis connection (optional)
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── referralController.js # Referral operations
│   └── adminController.js   # Admin operations
├── models/
│   ├── User.js              # User schema
│   ├── Referral.js          # Referral schema
│   └── Reward.js            # Reward schema
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── referralRoutes.js    # Referral endpoints
│   └── adminRoutes.js       # Admin endpoints
├── services/
│   ├── referralService.js   # Referral business logic
│   └── fraudDetectionService.js # Fraud prevention
├── middleware/
│   ├── auth.js              # JWT authentication
│   ├── errorHandler.js      # Global error handler
│   └── rateLimiter.js       # Rate limiting
├── validators/
│   ├── authValidator.js     # Auth validation
│   └── referralValidator.js # Referral validation
├── utils/
│   ├── jwt.js               # JWT utilities
│   ├── ipHelper.js          # IP and device detection
│   └── referralCodeGenerator.js # Code generation
└── server.js                # App entry point
```

## 🔧 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd referral-system
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/referral_system
JWT_SECRET=your_super_secret_jwt_key
FRONTEND_URL=http://localhost:3000
```

4. **Start MongoDB**
```bash
# Make sure MongoDB is running
mongod
```

5. **Run the application**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register    # Register new user
POST   /api/auth/login       # Login user
GET    /api/auth/me          # Get current user
POST   /api/auth/logout      # Logout user
```

### Referral
```
GET    /api/referral/my-code      # Get my referral code
GET    /api/referral/dashboard    # Get referral dashboard
GET    /api/referral/history      # Get referral history
POST   /api/referral/validate     # Validate referral code
POST   /api/referral/apply        # Apply referral code
GET    /api/referral/leaderboard  # Get top referrers
```

### Admin
```
GET    /api/admin/referrals       # Get all referrals
GET    /api/admin/top-referrers   # Get top referrers
GET    /api/admin/analytics       # Get analytics
PATCH  /api/admin/reward/:id      # Update reward status
PATCH  /api/admin/referral/:id    # Update referral status
```

## 🔐 Authentication

All protected routes require JWT token in:
- **Header**: `Authorization: Bearer <token>`
- **Cookie**: `token=<token>`

## 📊 Referral Flow

1. **User Registration**
   - User signs up with optional referral code
   - System validates code and prevents fraud
   - Creates referral record with status: `SIGNED_UP`

2. **Email Verification** (Optional)
   - Update referral status to: `VERIFIED`

3. **First Purchase**
   - Update referral status to: `PURCHASE_COMPLETED`
   - System issues reward automatically

4. **Reward Distribution**
   - Referral status: `REWARDED`
   - Referrer receives reward in wallet

## 🛡️ Fraud Prevention

The system implements multiple fraud detection mechanisms:

- ✅ **Self-referral prevention**
- ✅ **Duplicate email detection**
- ✅ **IP address abuse detection**
- ✅ **Device fingerprinting**
- ✅ **Rate limiting**
- ✅ **Email similarity detection**
- ✅ **Rapid referral detection**

## 💰 Reward Configuration

Configure rewards in `.env`:

```env
SIGNUP_REWARD=0           # Reward on signup (₹0)
PURCHASE_REWARD=200       # Reward on first purchase (₹200)
REFERRER_REWARD=200       # Reward for referrer (₹200)
```

## 📈 Example API Responses

### Register User
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "referralCode": "RUTVI1234"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "referralCode": "JOHND5X7K2",
    "referralLink": "http://localhost:3000/signup?ref=JOHND5X7K2",
    "totalReferrals": 0,
    "successfulReferrals": 0,
    "rewardBalance": 0
  }
}
```

### Referral Dashboard
```json
GET /api/referral/dashboard

Response:
{
  "success": true,
  "data": {
    "stats": {
      "totalReferrals": 10,
      "successfulReferrals": 7,
      "pendingReferrals": 3,
      "totalRewardsEarned": 1400,
      "referralCode": "RUTVI1234",
      "referralLink": "http://localhost:3000/signup?ref=RUTVI1234"
    },
    "history": [
      {
        "id": "...",
        "referredUser": {
          "name": "Jane Smith",
          "email": "jane@example.com"
        },
        "status": "REWARDED",
        "rewardStatus": "COMPLETED",
        "rewardAmount": 200,
        "createdAt": "2026-05-20T10:30:00.000Z",
        "isFraudulent": false
      }
    ]
  }
}
```

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  referralCode: String (unique),
  referredBy: ObjectId,
  totalReferrals: Number,
  successfulReferrals: Number,
  rewardBalance: Number,
  isVerified: Boolean,
  role: String (user/admin),
  timestamps: true
}
```

### Referral Model
```javascript
{
  referrerUserId: ObjectId,
  referredUserId: ObjectId (unique),
  referralCodeUsed: String,
  status: Enum (PENDING, SIGNED_UP, VERIFIED, PURCHASE_COMPLETED, REWARDED, REJECTED),
  rewardStatus: Enum (PENDING, COMPLETED, FAILED),
  rewardAmount: Number,
  signupIp: String,
  deviceFingerprint: String,
  fraudScore: Number,
  isFraudulent: Boolean,
  timestamps: true
}
```

### Reward Model
```javascript
{
  userId: ObjectId,
  referralId: ObjectId,
  amount: Number,
  rewardType: Enum (CASH, WALLET, DISCOUNT, POINTS),
  status: Enum (PENDING, COMPLETED, FAILED),
  issuedAt: Date,
  timestamps: true
}
```

## 🔍 Database Indexes

Optimized indexes for performance:
- `User`: email, referralCode, referredBy
- `Referral`: referrerUserId, referredUserId, referralCodeUsed, signupIp
- `Reward`: userId, referralId

## 🚦 Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Auth endpoints**: 5 requests per 15 minutes
- **Referral validation**: 10 requests per minute

## 🔒 Security Features

- ✅ Password hashing with bcrypt (12 rounds)
- ✅ JWT token authentication
- ✅ HTTP security headers (Helmet)
- ✅ MongoDB injection prevention
- ✅ XSS protection
- ✅ Rate limiting
- ✅ CORS configuration
- ✅ Input validation and sanitization

## 📦 Production Deployment

1. **Set environment to production**
```env
NODE_ENV=production
```

2. **Use production MongoDB**
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/referral_system
```

3. **Configure Redis for caching**
```env
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-password
```

4. **Use strong JWT secret**
```env
JWT_SECRET=use_a_very_strong_random_secret_here
```

5. **Enable HTTPS**
```env
# Use reverse proxy (nginx) for SSL termination
```

## 🎯 Best Practices Implemented

- ✅ Clean architecture with separation of concerns
- ✅ Service layer for business logic
- ✅ Async/await for asynchronous operations
- ✅ Proper error handling with try/catch
- ✅ Input validation and sanitization
- ✅ Database indexing for performance
- ✅ Environment-based configuration
- ✅ Modular and reusable code
- ✅ Security best practices
- ✅ Scalable folder structure

## 🧪 Testing

```bash
npm test
```

## 📝 License

ISC

## 👥 Support

For issues and questions, please open an issue in the repository.

---

Built with ❤️ using Node.js, Express, and MongoDB

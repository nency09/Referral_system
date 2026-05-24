# System Architecture & Design

## Overview

This referral system follows a **clean architecture** pattern with clear separation of concerns, making it maintainable, testable, and scalable.

## Architecture Layers

```
┌─────────────────────────────────────────┐
│         Client (Frontend)               │
│    React/Vue/Angular/Mobile App         │
└─────────────────┬───────────────────────┘
                  │ HTTP/HTTPS
┌─────────────────▼───────────────────────┐
│         API Layer (Routes)              │
│  - Authentication & Authorization       │
│  - Request Validation                   │
│  - Rate Limiting                        │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      Controller Layer                   │
│  - Request/Response handling            │
│  - Input validation                     │
│  - Error handling                       │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│       Service Layer                     │
│  - Business Logic                       │
│  - Referral Processing                  │
│  - Fraud Detection                      │
│  - Reward Distribution                  │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│       Data Layer (Models)               │
│  - MongoDB/Mongoose                     │
│  - Data Validation                      │
│  - Relationships                        │
└─────────────────────────────────────────┘
```

## Database Relationships

```
┌──────────────┐
│     User     │
│──────────────│
│ _id          │◄──────────┐
│ name         │           │
│ email        │           │
│ referralCode │           │
│ referredBy   │───────────┘ (Self-reference)
│ totalReferrals│
│ rewardBalance│
└──────┬───────┘
       │
       │ 1:N
       │
┌──────▼───────┐
│   Referral   │
│──────────────│
│ _id          │
│ referrerUserId│──────┐
│ referredUserId│      │
│ status       │      │
│ rewardStatus │      │
│ fraudScore   │      │
└──────┬───────┘      │
       │              │
       │ 1:N          │
       │              │
┌──────▼───────┐      │
│    Reward    │      │
│──────────────│      │
│ _id          │      │
│ userId       │◄─────┘
│ referralId   │
│ amount       │
│ rewardType   │
│ status       │
└──────────────┘
```

## Referral Flow Diagram

```
┌─────────────┐
│  User A     │
│  Registers  │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│ Generate Unique     │
│ Referral Code       │
│ (e.g., USERA5X7K2)  │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Share Referral Link │
│ with User B         │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ User B Clicks Link  │
│ ?ref=USERA5X7K2     │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Frontend Stores     │
│ Code in Cookie/     │
│ LocalStorage        │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ User B Registers    │
│ with Referral Code  │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Backend Validates:  │
│ - Code exists       │
│ - Not self-referral │
│ - No duplicate      │
│ - Fraud checks      │
└──────┬──────────────┘
       │
       ├─── Valid ────┐
       │              │
       │              ▼
       │      ┌───────────────┐
       │      │ Create        │
       │      │ Referral      │
       │      │ Record        │
       │      │ Status:       │
       │      │ SIGNED_UP     │
       │      └───────┬───────┘
       │              │
       │              ▼
       │      ┌───────────────┐
       │      │ User B        │
       │      │ Verifies      │
       │      │ Email         │
       │      └───────┬───────┘
       │              │
       │              ▼
       │      ┌───────────────┐
       │      │ Update Status:│
       │      │ VERIFIED      │
       │      └───────┬───────┘
       │              │
       │              ▼
       │      ┌───────────────┐
       │      │ User B Makes  │
       │      │ First Purchase│
       │      └───────┬───────┘
       │              │
       │              ▼
       │      ┌───────────────┐
       │      │ Update Status:│
       │      │ PURCHASE_     │
       │      │ COMPLETED     │
       │      └───────┬───────┘
       │              │
       │              ▼
       │      ┌───────────────┐
       │      │ Issue Reward  │
       │      │ to User A     │
       │      │ ₹200          │
       │      └───────┬───────┘
       │              │
       │              ▼
       │      ┌───────────────┐
       │      │ Update Status:│
       │      │ REWARDED      │
       │      └───────────────┘
       │
       └─── Invalid ──┐
                      │
                      ▼
              ┌───────────────┐
              │ Return Error  │
              │ Message       │
              └───────────────┘
```

## Fraud Detection System

```
┌─────────────────────┐
│ Referral Attempt    │
└──────────┬──────────┘
           │
           ▼
┌──────────────────────────────┐
│ Fraud Detection Checks       │
├──────────────────────────────┤
│ 1. Self-Referral Check       │
│    ├─ Same User ID?          │
│    └─ Score: +100 (Block)    │
│                              │
│ 2. IP Address Check          │
│    ├─ Same IP in 24h?        │
│    ├─ Count > 3?             │
│    └─ Score: +30             │
│                              │
│ 3. Device Fingerprint        │
│    ├─ Same device in 7d?     │
│    ├─ Count > 2?             │
│    └─ Score: +25             │
│                              │
│ 4. Email Similarity          │
│    ├─ Levenshtein distance   │
│    ├─ Similarity > 70%?      │
│    └─ Score: +25             │
│                              │
│ 5. Rapid Referrals           │
│    ├─ Referrals in 1 hour    │
│    ├─ Count > 5?             │
│    └─ Score: +20             │
│                              │
│ 6. Duplicate Email           │
│    ├─ Email exists?          │
│    └─ Score: +100 (Block)    │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────┐
│ Calculate Total      │
│ Fraud Score          │
│ (0-100)              │
└──────────┬───────────┘
           │
           ├─── Score < 50 ───┐
           │                  │
           │                  ▼
           │          ┌───────────────┐
           │          │ Allow         │
           │          │ Referral      │
           │          └───────────────┘
           │
           └─── Score >= 50 ──┐
                              │
                              ▼
                      ┌───────────────┐
                      │ Mark as       │
                      │ Fraudulent    │
                      │ Block Reward  │
                      └───────────────┘
```

## Security Layers

```
┌─────────────────────────────────────┐
│         Request                     │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  1. Helmet (HTTP Headers)           │
│     - XSS Protection                │
│     - Content Security Policy       │
│     - HSTS                          │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  2. CORS (Cross-Origin)             │
│     - Allowed origins               │
│     - Credentials handling          │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  3. Rate Limiting                   │
│     - IP-based throttling           │
│     - Endpoint-specific limits      │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  4. Input Validation                │
│     - express-validator             │
│     - Schema validation             │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  5. MongoDB Sanitization            │
│     - Prevent NoSQL injection       │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  6. JWT Authentication              │
│     - Token verification            │
│     - User authorization            │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  7. Business Logic                  │
│     - Fraud detection               │
│     - Access control                │
└─────────────────────────────────────┘
```

## Scalability Considerations

### Horizontal Scaling
```
┌─────────────┐
│ Load        │
│ Balancer    │
└──────┬──────┘
       │
       ├──────────┬──────────┬──────────┐
       │          │          │          │
       ▼          ▼          ▼          ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ Node.js  │ │ Node.js  │ │ Node.js  │ │ Node.js  │
│ Instance │ │ Instance │ │ Instance │ │ Instance │
└────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘
     │            │            │            │
     └────────────┴────────────┴────────────┘
                  │
                  ▼
          ┌───────────────┐
          │ Redis Cache   │
          │ (Session)     │
          └───────┬───────┘
                  │
                  ▼
          ┌───────────────┐
          │ MongoDB       │
          │ Replica Set   │
          └───────────────┘
```

### Caching Strategy
```
Request → Check Redis Cache
              │
              ├─── Cache Hit ────► Return Data
              │
              └─── Cache Miss ───► Query MongoDB
                                   │
                                   ├─► Store in Redis
                                   │
                                   └─► Return Data
```

### Database Optimization
- **Indexes**: All frequently queried fields
- **Compound Indexes**: Multi-field queries
- **TTL Indexes**: Auto-expire old data
- **Sharding**: Distribute data across servers
- **Read Replicas**: Separate read/write operations

## Performance Optimizations

1. **Database Indexing**
   - User: email, referralCode
   - Referral: referrerUserId, referredUserId, signupIp
   - Compound indexes for complex queries

2. **Redis Caching**
   - User sessions
   - Referral code lookups
   - Leaderboard data
   - Analytics data

3. **Query Optimization**
   - Use `.select()` to limit fields
   - Use `.lean()` for read-only queries
   - Pagination for large datasets
   - Aggregation pipelines for analytics

4. **Connection Pooling**
   - MongoDB connection pool
   - Redis connection pool

## Monitoring & Logging

```
Application
    │
    ├─► Winston/Morgan (Logging)
    │   └─► Log Files / ELK Stack
    │
    ├─► Error Tracking (Sentry)
    │   └─► Error Alerts
    │
    ├─► Performance Monitoring (New Relic/DataDog)
    │   └─► Metrics Dashboard
    │
    └─► Health Checks
        └─► /health endpoint
```

## Deployment Architecture

```
┌─────────────────────────────────────┐
│         CDN (Static Assets)         │
└─────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────┐
│         Nginx (Reverse Proxy)       │
│         - SSL Termination           │
│         - Load Balancing            │
└─────────────────┬───────────────────┘
                  │
┌─────────────────▼───────────────────┐
│         Node.js Cluster             │
│         - PM2 Process Manager       │
│         - Multiple Workers          │
└─────────────────┬───────────────────┘
                  │
        ┌─────────┴─────────┐
        │                   │
┌───────▼────────┐  ┌───────▼────────┐
│ Redis Cluster  │  │ MongoDB Atlas  │
│ (Caching)      │  │ (Database)     │
└────────────────┘  └────────────────┘
```

## Best Practices Implemented

✅ **Separation of Concerns**: Routes → Controllers → Services → Models
✅ **DRY Principle**: Reusable utilities and middleware
✅ **Error Handling**: Centralized error handler
✅ **Input Validation**: Request validation at entry point
✅ **Security**: Multiple security layers
✅ **Scalability**: Stateless design, caching, indexing
✅ **Maintainability**: Clean code, modular structure
✅ **Documentation**: Comprehensive docs and comments
✅ **Testing**: Testable architecture
✅ **Monitoring**: Health checks and logging

## Future Enhancements

1. **Multi-level Referrals**: Support for referral chains
2. **WebSocket Integration**: Real-time notifications
3. **Email Service**: Automated email notifications
4. **SMS Integration**: OTP verification
5. **Analytics Dashboard**: Advanced reporting
6. **A/B Testing**: Experiment with reward amounts
7. **Gamification**: Badges, achievements, levels
8. **API Rate Limiting per User**: User-specific limits
9. **Webhook Support**: External integrations
10. **GraphQL API**: Alternative to REST

---

This architecture is designed to be **production-ready**, **scalable**, and **maintainable** for real-world applications.

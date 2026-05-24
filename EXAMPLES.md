# Example MongoDB Documents

## User Document Example

```json
{
  "_id": "664f1234567890abcdef1234",
  "name": "Rutvi Patel",
  "email": "rutvi@example.com",
  "password": "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYILCpEJKKW",
  "referralCode": "RUTVI1234",
  "referredBy": "664f1234567890abcdef5678",
  "totalReferrals": 15,
  "successfulReferrals": 12,
  "rewardBalance": 2400,
  "isVerified": true,
  "role": "user",
  "isActive": true,
  "lastLogin": "2026-05-23T10:30:00.000Z",
  "createdAt": "2026-01-15T08:00:00.000Z",
  "updatedAt": "2026-05-23T10:30:00.000Z"
}
```

## Referral Document Example

```json
{
  "_id": "664f9876543210fedcba4321",
  "referrerUserId": "664f1234567890abcdef1234",
  "referredUserId": "664f1234567890abcdef9012",
  "referralCodeUsed": "RUTVI1234",
  "status": "REWARDED",
  "rewardStatus": "COMPLETED",
  "rewardAmount": 200,
  "signupIp": "192.168.1.100",
  "deviceFingerprint": "dGVzdGZpbmdlcnByaW50MTIzNDU2Nzg5MA==",
  "metadata": {
    "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "platform": "Windows",
    "browser": "Chrome"
  },
  "fraudScore": 5,
  "isFraudulent": false,
  "notes": "",
  "createdAt": "2026-05-20T14:25:00.000Z",
  "updatedAt": "2026-05-21T09:15:00.000Z"
}
```

## Reward Document Example

```json
{
  "_id": "664fabc123def456789012cd",
  "userId": "664f1234567890abcdef1234",
  "referralId": "664f9876543210fedcba4321",
  "amount": 200,
  "rewardType": "WALLET",
  "status": "COMPLETED",
  "issuedAt": "2026-05-21T09:15:00.000Z",
  "completedAt": "2026-05-21T09:15:05.000Z",
  "failureReason": null,
  "metadata": {},
  "createdAt": "2026-05-21T09:15:00.000Z",
  "updatedAt": "2026-05-21T09:15:05.000Z"
}
```

---

# Complete User Journey Examples

## Example 1: Successful Referral Flow

### Step 1: User A Registers
```bash
POST /api/auth/register
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "password": "securepass123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "664f1111111111111111aaaa",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "referralCode": "ALICE6H9K3",
    "referralLink": "http://localhost:3000/signup?ref=ALICE6H9K3",
    "totalReferrals": 0,
    "successfulReferrals": 0,
    "rewardBalance": 0,
    "isVerified": false,
    "role": "user",
    "createdAt": "2026-05-23T10:00:00.000Z"
  }
}
```

### Step 2: User A Shares Referral Link
```
Referral Link: http://localhost:3000/signup?ref=ALICE6H9K3
```

### Step 3: User B Validates Code (Optional)
```bash
POST /api/referral/validate
{
  "referralCode": "ALICE6H9K3"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "message": "Valid referral code",
    "referrer": {
      "name": "Alice Johnson",
      "referralCode": "ALICE6H9K3"
    }
  }
}
```

### Step 4: User B Registers with Referral Code
```bash
POST /api/auth/register
{
  "name": "Bob Smith",
  "email": "bob@example.com",
  "password": "securepass456",
  "referralCode": "ALICE6H9K3"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "664f2222222222222222bbbb",
    "name": "Bob Smith",
    "email": "bob@example.com",
    "referralCode": "BOBS5X2K9",
    "referredBy": "664f1111111111111111aaaa",
    "totalReferrals": 0,
    "successfulReferrals": 0,
    "rewardBalance": 0,
    "isVerified": false,
    "role": "user",
    "createdAt": "2026-05-23T11:00:00.000Z"
  }
}
```

**Database State After Registration:**

User A (Alice):
```json
{
  "_id": "664f1111111111111111aaaa",
  "totalReferrals": 1,
  "successfulReferrals": 0,
  "rewardBalance": 0
}
```

Referral Record Created:
```json
{
  "_id": "664f3333333333333333cccc",
  "referrerUserId": "664f1111111111111111aaaa",
  "referredUserId": "664f2222222222222222bbbb",
  "referralCodeUsed": "ALICE6H9K3",
  "status": "SIGNED_UP",
  "rewardStatus": "PENDING",
  "rewardAmount": 0,
  "signupIp": "192.168.1.50",
  "fraudScore": 0,
  "isFraudulent": false
}
```

### Step 5: User B Makes First Purchase (Admin Updates)
```bash
PATCH /api/admin/referral/664f3333333333333333cccc
Authorization: Bearer <admin_token>
{
  "status": "PURCHASE_COMPLETED"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "664f3333333333333333cccc",
    "status": "REWARDED",
    "rewardStatus": "COMPLETED",
    "rewardAmount": 200
  }
}
```

**Database State After Purchase:**

User A (Alice) - Updated:
```json
{
  "_id": "664f1111111111111111aaaa",
  "totalReferrals": 1,
  "successfulReferrals": 1,
  "rewardBalance": 200
}
```

Reward Record Created:
```json
{
  "_id": "664f4444444444444444dddd",
  "userId": "664f1111111111111111aaaa",
  "referralId": "664f3333333333333333cccc",
  "amount": 200,
  "rewardType": "WALLET",
  "status": "COMPLETED",
  "issuedAt": "2026-05-23T12:00:00.000Z",
  "completedAt": "2026-05-23T12:00:05.000Z"
}
```

### Step 6: User A Checks Dashboard
```bash
GET /api/referral/dashboard
Authorization: Bearer <alice_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalReferrals": 1,
      "successfulReferrals": 1,
      "pendingReferrals": 0,
      "totalRewardsEarned": 200,
      "referralCode": "ALICE6H9K3",
      "referralLink": "http://localhost:3000/signup?ref=ALICE6H9K3"
    },
    "history": [
      {
        "id": "664f3333333333333333cccc",
        "referredUser": {
          "name": "Bob Smith",
          "email": "bob@example.com"
        },
        "status": "REWARDED",
        "rewardStatus": "COMPLETED",
        "rewardAmount": 200,
        "createdAt": "2026-05-23T11:00:00.000Z",
        "isFraudulent": false
      }
    ]
  }
}
```

---

## Example 2: Fraud Detection - Self Referral

```bash
POST /api/auth/register
{
  "name": "Charlie Brown",
  "email": "charlie2@example.com",
  "password": "password123",
  "referralCode": "CHARLIE7X3K1"  // Charlie's own code
}
```

**Response:**
```json
{
  "success": false,
  "message": "Cannot refer yourself"
}
```

---

## Example 3: Fraud Detection - Same IP Abuse

**Scenario**: 5 signups from same IP in 24 hours

Referral Record:
```json
{
  "_id": "664f5555555555555555eeee",
  "referrerUserId": "664f1111111111111111aaaa",
  "referredUserId": "664f6666666666666666ffff",
  "referralCodeUsed": "ALICE6H9K3",
  "status": "SIGNED_UP",
  "rewardStatus": "PENDING",
  "signupIp": "192.168.1.100",
  "fraudScore": 30,
  "isFraudulent": false,
  "notes": "Multiple signups from same IP"
}
```

---

## Example 4: Admin Analytics

```bash
GET /api/admin/analytics
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalReferrals": 500,
    "successfulReferrals": 350,
    "pendingReferrals": 120,
    "fraudulentReferrals": 30,
    "totalRewardsIssued": 70000,
    "conversionRate": "70.00%"
  }
}
```

---

## Example 5: Leaderboard

```bash
GET /api/referral/leaderboard?limit=5
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "name": "Alice Johnson",
      "successfulReferrals": 25,
      "rewardBalance": 5000,
      "memberSince": "2026-01-15T08:00:00.000Z"
    },
    {
      "rank": 2,
      "name": "Bob Smith",
      "successfulReferrals": 18,
      "rewardBalance": 3600,
      "memberSince": "2026-02-10T10:30:00.000Z"
    },
    {
      "rank": 3,
      "name": "Charlie Brown",
      "successfulReferrals": 15,
      "rewardBalance": 3000,
      "memberSince": "2026-03-05T14:20:00.000Z"
    }
  ]
}
```

---

## Example 6: Error Responses

### Invalid Referral Code
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "referralCode",
      "message": "Invalid referral code format"
    }
  ]
}
```

### Duplicate Email
```json
{
  "success": false,
  "message": "Email already registered"
}
```

### Unauthorized Access
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### Rate Limit Exceeded
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later"
}
```

---

## Example 7: Frontend Integration

### React Example - Signup with Referral

```javascript
import { useState, useEffect } from 'react';
import axios from 'axios';

function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    referralCode: ''
  });

  useEffect(() => {
    // Get referral code from URL
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    
    if (refCode) {
      setFormData(prev => ({ ...prev, referralCode: refCode }));
      
      // Validate code
      axios.post('/api/referral/validate', { referralCode: refCode })
        .then(res => {
          if (res.data.data.valid) {
            alert(`You were referred by ${res.data.data.referrer.name}`);
          }
        });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post('/api/auth/register', formData);
      localStorage.setItem('token', response.data.token);
      // Redirect to dashboard
    } catch (error) {
      console.error(error.response.data.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Name"
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
      />
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
      />
      <input
        type="password"
        placeholder="Password"
        value={formData.password}
        onChange={(e) => setFormData({...formData, password: e.target.value})}
      />
      <input
        type="text"
        placeholder="Referral Code (Optional)"
        value={formData.referralCode}
        onChange={(e) => setFormData({...formData, referralCode: e.target.value})}
      />
      <button type="submit">Sign Up</button>
    </form>
  );
}
```

### React Example - Referral Dashboard

```javascript
import { useState, useEffect } from 'react';
import axios from 'axios';

function ReferralDashboard() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/referral/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboard(response.data.data);
    };

    fetchDashboard();
  }, []);

  if (!dashboard) return <div>Loading...</div>;

  return (
    <div>
      <h1>My Referral Dashboard</h1>
      
      <div className="stats">
        <div>Total Referrals: {dashboard.stats.totalReferrals}</div>
        <div>Successful: {dashboard.stats.successfulReferrals}</div>
        <div>Pending: {dashboard.stats.pendingReferrals}</div>
        <div>Rewards Earned: ₹{dashboard.stats.totalRewardsEarned}</div>
      </div>

      <div className="referral-link">
        <h3>Your Referral Link:</h3>
        <input 
          type="text" 
          value={dashboard.stats.referralLink} 
          readOnly 
        />
        <button onClick={() => navigator.clipboard.writeText(dashboard.stats.referralLink)}>
          Copy Link
        </button>
      </div>

      <div className="history">
        <h3>Referral History</h3>
        {dashboard.history.map(ref => (
          <div key={ref.id}>
            <p>{ref.referredUser.name} - {ref.status}</p>
            <p>Reward: ₹{ref.rewardAmount}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

These examples demonstrate the complete functionality of the referral system!

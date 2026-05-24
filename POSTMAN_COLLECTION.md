# Postman Collection Examples

## Environment Variables
Create these variables in Postman:
- `BASE_URL`: http://localhost:5000
- `TOKEN`: (will be set automatically after login)

---

## 1. Authentication Endpoints

### 1.1 Register User
```
POST {{BASE_URL}}/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### 1.2 Register with Referral Code
```
POST {{BASE_URL}}/api/auth/register
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "referralCode": "JOHND5X7K2"
}
```

### 1.3 Login
```
POST {{BASE_URL}}/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

// Save token from response
Tests:
pm.test("Login successful", function () {
    pm.response.to.have.status(200);
    var jsonData = pm.response.json();
    pm.environment.set("TOKEN", jsonData.token);
});
```

### 1.4 Get Current User
```
GET {{BASE_URL}}/api/auth/me
Authorization: Bearer {{TOKEN}}
```

### 1.5 Logout
```
POST {{BASE_URL}}/api/auth/logout
Authorization: Bearer {{TOKEN}}
```

---

## 2. Referral Endpoints

### 2.1 Get My Referral Code
```
GET {{BASE_URL}}/api/referral/my-code
Authorization: Bearer {{TOKEN}}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "referralCode": "JOHND5X7K2",
    "referralLink": "http://localhost:3000/signup?ref=JOHND5X7K2"
  }
}
```

### 2.2 Get Referral Dashboard
```
GET {{BASE_URL}}/api/referral/dashboard
Authorization: Bearer {{TOKEN}}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalReferrals": 10,
      "successfulReferrals": 7,
      "pendingReferrals": 3,
      "totalRewardsEarned": 1400,
      "referralCode": "JOHND5X7K2",
      "referralLink": "http://localhost:3000/signup?ref=JOHND5X7K2"
    },
    "history": [
      {
        "id": "664f1234567890abcdef1234",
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

### 2.3 Get Referral History
```
GET {{BASE_URL}}/api/referral/history
Authorization: Bearer {{TOKEN}}
```

### 2.4 Validate Referral Code
```
POST {{BASE_URL}}/api/referral/validate
Content-Type: application/json

{
  "referralCode": "JOHND5X7K2"
}
```

**Response (Valid):**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "message": "Valid referral code",
    "referrer": {
      "name": "John Doe",
      "referralCode": "JOHND5X7K2"
    }
  }
}
```

**Response (Invalid):**
```json
{
  "success": true,
  "data": {
    "valid": false,
    "message": "Invalid referral code"
  }
}
```

### 2.5 Apply Referral Code (Existing User)
```
POST {{BASE_URL}}/api/referral/apply
Authorization: Bearer {{TOKEN}}
Content-Type: application/json

{
  "referralCode": "JOHND5X7K2"
}
```

### 2.6 Get Leaderboard
```
GET {{BASE_URL}}/api/referral/leaderboard?limit=10
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "name": "John Doe",
      "successfulReferrals": 25,
      "rewardBalance": 5000,
      "memberSince": "2026-01-15T08:00:00.000Z"
    },
    {
      "rank": 2,
      "name": "Jane Smith",
      "successfulReferrals": 18,
      "rewardBalance": 3600,
      "memberSince": "2026-02-10T10:30:00.000Z"
    }
  ]
}
```

---

## 3. Admin Endpoints

### 3.1 Get All Referrals
```
GET {{BASE_URL}}/api/admin/referrals?page=1&limit=20
Authorization: Bearer {{TOKEN}}
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `status`: Filter by status (PENDING, SIGNED_UP, VERIFIED, etc.)
- `fraudulent`: Filter fraudulent referrals (true/false)

**Response:**
```json
{
  "success": true,
  "data": {
    "referrals": [
      {
        "_id": "664f1234567890abcdef1234",
        "referrerUserId": {
          "_id": "664f1234567890abcdef5678",
          "name": "John Doe",
          "email": "john@example.com",
          "referralCode": "JOHND5X7K2"
        },
        "referredUserId": {
          "_id": "664f1234567890abcdef9012",
          "name": "Jane Smith",
          "email": "jane@example.com"
        },
        "referralCodeUsed": "JOHND5X7K2",
        "status": "REWARDED",
        "rewardStatus": "COMPLETED",
        "rewardAmount": 200,
        "signupIp": "192.168.1.1",
        "fraudScore": 0,
        "isFraudulent": false,
        "createdAt": "2026-05-20T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8
    }
  }
}
```

### 3.2 Get Top Referrers
```
GET {{BASE_URL}}/api/admin/top-referrers?limit=50
Authorization: Bearer {{TOKEN}}
```

### 3.3 Get Analytics
```
GET {{BASE_URL}}/api/admin/analytics
Authorization: Bearer {{TOKEN}}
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

### 3.4 Update Referral Status
```
PATCH {{BASE_URL}}/api/admin/referral/664f1234567890abcdef1234
Authorization: Bearer {{TOKEN}}
Content-Type: application/json

{
  "status": "PURCHASE_COMPLETED",
  "notes": "First purchase completed"
}
```

### 3.5 Update Reward Status
```
PATCH {{BASE_URL}}/api/admin/reward/664f1234567890abcdef5678
Authorization: Bearer {{TOKEN}}
Content-Type: application/json

{
  "status": "COMPLETED"
}
```

**Or mark as failed:**
```json
{
  "status": "FAILED",
  "failureReason": "Insufficient balance"
}
```

---

## 4. Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "User role 'user' is not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Server Error"
}
```

---

## 5. Complete User Flow Example

### Step 1: User A Registers
```
POST {{BASE_URL}}/api/auth/register
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "password123"
}
// Save token and referralCode from response
```

### Step 2: User A Gets Referral Link
```
GET {{BASE_URL}}/api/referral/my-code
Authorization: Bearer {{TOKEN}}
// Response: { referralCode: "ALICE6H9K3", referralLink: "..." }
```

### Step 3: User B Validates Code (Optional)
```
POST {{BASE_URL}}/api/referral/validate
{
  "referralCode": "ALICE6H9K3"
}
```

### Step 4: User B Registers with Referral Code
```
POST {{BASE_URL}}/api/auth/register
{
  "name": "Bob",
  "email": "bob@example.com",
  "password": "password123",
  "referralCode": "ALICE6H9K3"
}
```

### Step 5: Admin Updates Referral Status (After Purchase)
```
PATCH {{BASE_URL}}/api/admin/referral/{referralId}
Authorization: Bearer {{ADMIN_TOKEN}}
{
  "status": "PURCHASE_COMPLETED"
}
// This automatically issues reward to Alice
```

### Step 6: User A Checks Dashboard
```
GET {{BASE_URL}}/api/referral/dashboard
Authorization: Bearer {{ALICE_TOKEN}}
// Shows: totalReferrals: 1, successfulReferrals: 1, rewardBalance: 200
```

---

## 6. Testing Fraud Prevention

### Test 1: Self-Referral (Should Fail)
```
POST {{BASE_URL}}/api/auth/register
{
  "name": "Alice",
  "email": "alice2@example.com",
  "password": "password123",
  "referralCode": "ALICE6H9K3"  // Alice's own code
}
// Expected: Error - "Cannot refer yourself"
```

### Test 2: Duplicate Referral (Should Fail)
```
POST {{BASE_URL}}/api/referral/apply
Authorization: Bearer {{BOB_TOKEN}}
{
  "referralCode": "CHARLIE5X2K9"
}
// Expected: Error - "You have already been referred by someone"
```

### Test 3: Invalid Code (Should Fail)
```
POST {{BASE_URL}}/api/referral/validate
{
  "referralCode": "INVALID123"
}
// Expected: { valid: false, message: "Invalid referral code" }
```

---

## 7. Postman Pre-request Scripts

### Auto-login Script
```javascript
// Add to Collection Pre-request Script
if (!pm.environment.get("TOKEN")) {
    pm.sendRequest({
        url: pm.environment.get("BASE_URL") + "/api/auth/login",
        method: 'POST',
        header: {
            'Content-Type': 'application/json',
        },
        body: {
            mode: 'raw',
            raw: JSON.stringify({
                email: "admin@example.com",
                password: "admin123"
            })
        }
    }, function (err, res) {
        if (!err) {
            var jsonData = res.json();
            pm.environment.set("TOKEN", jsonData.token);
        }
    });
}
```

---

## 8. Postman Tests

### Add to Collection Tests
```javascript
// Check response time
pm.test("Response time is less than 500ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(500);
});

// Check success field
pm.test("Response has success field", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('success');
});

// Check status code
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});
```

---

**Note**: Replace `{{BASE_URL}}` with your actual server URL and `{{TOKEN}}` with valid JWT tokens.

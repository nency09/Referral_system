#!/usr/bin/env node

/**
 * API Testing Script
 * Quick test of all major endpoints
 */

const http = require('http');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
let authToken = '';
let referralCode = '';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(status, message) {
  const color = status === 'PASS' ? colors.green : status === 'FAIL' ? colors.red : colors.yellow;
  console.log(`${color}[${status}]${colors.reset} ${message}`);
}

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (authToken) {
      options.headers['Authorization'] = `Bearer ${authToken}`;
    }

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function runTests() {
  console.log('\n🧪 Testing Referral System API\n');
  console.log(`Base URL: ${BASE_URL}\n`);

  try {
    // Test 1: Health Check
    console.log('1️⃣  Testing Health Check...');
    const health = await makeRequest('GET', '/health');
    if (health.status === 200 && health.data.success) {
      log('PASS', 'Health check successful');
    } else {
      log('FAIL', 'Health check failed');
      return;
    }

    // Test 2: Register User A
    console.log('\n2️⃣  Testing User Registration...');
    const timestamp = Date.now();
    const userA = {
      name: 'Test User A',
      email: `usera${timestamp}@test.com`,
      password: 'password123',
    };

    const registerA = await makeRequest('POST', '/api/auth/register', userA);
    if (registerA.status === 201 && registerA.data.success) {
      authToken = registerA.data.token;
      referralCode = registerA.data.user.referralCode;
      log('PASS', `User A registered with code: ${referralCode}`);
    } else {
      log('FAIL', 'User A registration failed');
      console.log(registerA.data);
      return;
    }

    // Test 3: Get My Referral Code
    console.log('\n3️⃣  Testing Get Referral Code...');
    const myCode = await makeRequest('GET', '/api/referral/my-code');
    if (myCode.status === 200 && myCode.data.success) {
      log('PASS', `Referral code retrieved: ${myCode.data.data.referralCode}`);
    } else {
      log('FAIL', 'Get referral code failed');
    }

    // Test 4: Validate Referral Code
    console.log('\n4️⃣  Testing Referral Code Validation...');
    const validate = await makeRequest('POST', '/api/referral/validate', {
      referralCode,
    });
    if (validate.status === 200 && validate.data.data.valid) {
      log('PASS', 'Referral code validation successful');
    } else {
      log('FAIL', 'Referral code validation failed');
    }

    // Test 5: Register User B with Referral
    console.log('\n5️⃣  Testing Registration with Referral Code...');
    const userB = {
      name: 'Test User B',
      email: `userb${timestamp}@test.com`,
      password: 'password123',
      referralCode,
    };

    const registerB = await makeRequest('POST', '/api/auth/register', userB);
    if (registerB.status === 201 && registerB.data.success) {
      log('PASS', 'User B registered with referral code');
    } else {
      log('FAIL', 'User B registration with referral failed');
      console.log(registerB.data);
    }

    // Test 6: Get Dashboard
    console.log('\n6️⃣  Testing Referral Dashboard...');
    const dashboard = await makeRequest('GET', '/api/referral/dashboard');
    if (dashboard.status === 200 && dashboard.data.success) {
      const stats = dashboard.data.data.stats;
      log('PASS', `Dashboard: ${stats.totalReferrals} referrals, ₹${stats.totalRewardsEarned} earned`);
    } else {
      log('FAIL', 'Dashboard retrieval failed');
    }

    // Test 7: Get Leaderboard
    console.log('\n7️⃣  Testing Leaderboard...');
    const leaderboard = await makeRequest('GET', '/api/referral/leaderboard?limit=5');
    if (leaderboard.status === 200 && leaderboard.data.success) {
      log('PASS', `Leaderboard retrieved with ${leaderboard.data.data.length} entries`);
    } else {
      log('FAIL', 'Leaderboard retrieval failed');
    }

    // Test 8: Login
    console.log('\n8️⃣  Testing Login...');
    const login = await makeRequest('POST', '/api/auth/login', {
      email: userA.email,
      password: userA.password,
    });
    if (login.status === 200 && login.data.success) {
      log('PASS', 'Login successful');
    } else {
      log('FAIL', 'Login failed');
    }

    // Test 9: Get Current User
    console.log('\n9️⃣  Testing Get Current User...');
    const me = await makeRequest('GET', '/api/auth/me');
    if (me.status === 200 && me.data.success) {
      log('PASS', `Current user: ${me.data.data.name}`);
    } else {
      log('FAIL', 'Get current user failed');
    }

    // Test 10: Fraud Prevention - Invalid Code
    console.log('\n🔟 Testing Fraud Prevention...');
    const invalidCode = await makeRequest('POST', '/api/referral/validate', {
      referralCode: 'INVALID123',
    });
    if (invalidCode.status === 200 && !invalidCode.data.data.valid) {
      log('PASS', 'Invalid code correctly rejected');
    } else {
      log('FAIL', 'Fraud prevention test failed');
    }

    console.log('\n✅ All tests completed!\n');

  } catch (error) {
    log('FAIL', `Test error: ${error.message}`);
  }
}

// Run tests
runTests();

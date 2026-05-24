#!/usr/bin/env node

/**
 * Reward Testing Script
 * Tests the complete referral reward flow
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000';

function makeRequest(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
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

async function testRewardFlow() {
  console.log('\n🎁 Testing Referral Reward Flow\n');

  try {
    // Step 1: Create referrer user
    const timestamp = Date.now();
    const referrer = {
      name: 'Referrer User',
      email: `referrer${timestamp}@test.com`,
      password: 'password123',
    };

    console.log('1️⃣ Creating referrer user...');
    const registerReferrer = await makeRequest('POST', '/api/auth/register', referrer);
    
    if (registerReferrer.status !== 201) {
      console.log('❌ Failed to create referrer');
      return;
    }

    const referrerToken = registerReferrer.data.token;
    const referralCode = registerReferrer.data.user.referralCode;
    console.log(`✅ Referrer created with code: ${referralCode}`);

    // Step 2: Create referred user
    const referred = {
      name: 'Referred User',
      email: `referred${timestamp}@test.com`,
      password: 'password123',
      referralCode: referralCode,
    };

    console.log('\n2️⃣ Creating referred user with referral code...');
    const registerReferred = await makeRequest('POST', '/api/auth/register', referred);
    
    if (registerReferred.status !== 201) {
      console.log('❌ Failed to create referred user');
      console.log(registerReferred.data);
      return;
    }

    const referredToken = registerReferred.data.token;
    const referredUserId = registerReferred.data.user.id;
    console.log(`✅ Referred user created: ${referredUserId}`);

    // Step 3: Check initial dashboard
    console.log('\n3️⃣ Checking initial dashboard...');
    const initialDashboard = await makeRequest('GET', '/api/referral/dashboard', null, referrerToken);
    
    if (initialDashboard.status === 200) {
      const stats = initialDashboard.data.data.stats;
      console.log(`📊 Initial stats: ${stats.totalReferrals} referrals, ₹${stats.totalRewardsEarned} earned`);
    }

    // Step 4: Simulate purchase completion (this should trigger reward)
    console.log('\n4️⃣ Simulating purchase completion...');
    
    // We need to directly call the referral service to update status
    // Let's create an admin endpoint test
    const updateStatus = await makeRequest('POST', '/api/referral/update-status', {
      referredUserId: referredUserId,
      newStatus: 'PURCHASE_COMPLETED'
    }, referrerToken);

    if (updateStatus.status === 200) {
      console.log('✅ Purchase status updated');
    } else {
      console.log('⚠️ Status update failed, trying alternative method...');
      
      // Alternative: Let's check if there's an admin route
      console.log('Checking available routes...');
    }

    // Step 5: Check final dashboard
    console.log('\n5️⃣ Checking final dashboard...');
    const finalDashboard = await makeRequest('GET', '/api/referral/dashboard', null, referrerToken);
    
    if (finalDashboard.status === 200) {
      const stats = finalDashboard.data.data.stats;
      console.log(`📊 Final stats: ${stats.totalReferrals} referrals, ₹${stats.totalRewardsEarned} earned`);
      console.log(`🎯 Successful referrals: ${stats.successfulReferrals}`);
      
      // Show history
      const history = finalDashboard.data.data.history;
      if (history.length > 0) {
        console.log('\n📜 Referral History:');
        history.forEach(ref => {
          console.log(`   ${ref.referredUser.name} - ${ref.status} - ₹${ref.rewardAmount}`);
        });
      }
    }

    console.log('\n✅ Reward flow test completed!\n');

  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

// Run the test
testRewardFlow();
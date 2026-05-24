#!/usr/bin/env node

/**
 * Test ₹100 per referral system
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

async function test100RewardSystem() {
  console.log('\n💰 Testing ₹100 Per Referral System\n');

  try {
    const timestamp = Date.now();

    // Create main user (referrer)
    const mainUser = {
      name: 'Main User',
      email: `main${timestamp}@test.com`,
      password: 'password123',
    };

    console.log('1️⃣ Creating main user...');
    const registerMain = await makeRequest('POST', '/api/auth/register', mainUser);
    
    if (registerMain.status !== 201) {
      console.log('❌ Failed to create main user');
      return;
    }

    const mainToken = registerMain.data.token;
    const referralCode = registerMain.data.user.referralCode;
    console.log(`✅ Main user created with code: ${referralCode}`);

    // Create first referred user
    const friend1 = {
      name: 'Friend 1',
      email: `friend1${timestamp}@test.com`,
      password: 'password123',
      referralCode: referralCode,
    };

    console.log('\n2️⃣ Creating first friend with referral code...');
    const registerFriend1 = await makeRequest('POST', '/api/auth/register', friend1);
    
    if (registerFriend1.status !== 201) {
      console.log('❌ Failed to create friend 1');
      return;
    }
    console.log('✅ Friend 1 registered');

    // Check dashboard after 1 referral
    console.log('\n3️⃣ Checking dashboard after 1 referral...');
    const dashboard1 = await makeRequest('GET', '/api/referral/dashboard', null, mainToken);
    
    if (dashboard1.status === 200) {
      const stats = dashboard1.data.data.stats;
      console.log(`📊 After 1 referral: ${stats.totalReferrals} total, ₹${stats.totalRewardsEarned} earned`);
    }

    // Create second referred user
    const friend2 = {
      name: 'Friend 2',
      email: `friend2${timestamp}@test.com`,
      password: 'password123',
      referralCode: referralCode,
    };

    console.log('\n4️⃣ Creating second friend with referral code...');
    const registerFriend2 = await makeRequest('POST', '/api/auth/register', friend2);
    
    if (registerFriend2.status !== 201) {
      console.log('❌ Failed to create friend 2');
      return;
    }
    console.log('✅ Friend 2 registered');

    // Check dashboard after 2 referrals
    console.log('\n5️⃣ Checking dashboard after 2 referrals...');
    const dashboard2 = await makeRequest('GET', '/api/referral/dashboard', null, mainToken);
    
    if (dashboard2.status === 200) {
      const stats = dashboard2.data.data.stats;
      console.log(`📊 After 2 referrals: ${stats.totalReferrals} total, ₹${stats.totalRewardsEarned} earned`);
      
      console.log('\n📜 Referral History:');
      const history = dashboard2.data.data.history;
      history.forEach((ref, index) => {
        console.log(`   ${index + 1}. ${ref.referredUser.name} - ${ref.status} - ₹${ref.rewardAmount}`);
      });
    }

    console.log('\n💡 Note: Referrals start as "SIGNED_UP" with ₹0 reward');
    console.log('💡 Run the trigger-reward.js script to convert them to "REWARDED" status');
    console.log('💡 After triggering: 1 referral = ₹100, 2 referrals = ₹200');

    console.log('\n✅ Test completed!\n');

  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

// Run the test
test100RewardSystem();
#!/usr/bin/env node

/**
 * Fix Existing Rewards Script
 * Updates existing ₹200 rewards to ₹100
 */

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User');
const Referral = require('./src/models/Referral');
const Reward = require('./src/models/Reward');

async function fixExistingRewards() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find all rewards with ₹200 amount
    const rewardsToFix = await Reward.find({ amount: 200 });
    console.log(`\n📋 Found ${rewardsToFix.length} rewards with ₹200 to fix:\n`);

    for (const reward of rewardsToFix) {
      console.log(`🔄 Fixing reward ID: ${reward._id}...`);
      
      // Update reward amount to ₹100
      reward.amount = 100;
      await reward.save();
      
      // Update user's reward balance (subtract ₹100 for each reward)
      const user = await User.findById(reward.userId);
      if (user) {
        user.rewardBalance = user.rewardBalance - 100; // Reduce by ₹100
        await user.save();
        console.log(`✅ Fixed reward for ${user.name}: ₹200 → ₹100`);
      }
    }

    // Also fix referral amounts
    const referralsToFix = await Referral.find({ rewardAmount: 200 });
    console.log(`\n📋 Found ${referralsToFix.length} referrals with ₹200 reward amount:\n`);

    for (const referral of referralsToFix) {
      referral.rewardAmount = 100;
      await referral.save();
      console.log(`✅ Fixed referral reward amount: ₹200 → ₹100`);
    }

    console.log('\n🎉 All existing rewards fixed to ₹100!');
    console.log('💡 New rewards will now be ₹100 per referral');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('📤 Disconnected from MongoDB');
  }
}

// Run the script
fixExistingRewards();
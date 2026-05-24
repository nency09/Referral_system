#!/usr/bin/env node

/**
 * Trigger Reward Script
 * Manually triggers rewards for existing referrals
 */

const mongoose = require('mongoose');
require('dotenv').config();

const Referral = require('./src/models/Referral');
const referralService = require('./src/services/referralService');

async function triggerRewards() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find all SIGNED_UP referrals
    const pendingReferrals = await Referral.find({ 
      status: 'SIGNED_UP',
      isFraudulent: false 
    }).populate('referrerUserId', 'name email');

    console.log(`\n📋 Found ${pendingReferrals.length} pending referrals:\n`);

    for (const referral of pendingReferrals) {
      console.log(`🔄 Processing referral for ${referral.referrerUserId.name}...`);
      
      try {
        // Update status to PURCHASE_COMPLETED
        referral.status = 'PURCHASE_COMPLETED';
        await referral.save();
        
        // Issue reward
        const reward = await referralService.issueReward(referral._id);
        
        console.log(`✅ Reward issued: ₹${reward.amount} for ${referral.referrerUserId.name}`);
        
      } catch (error) {
        console.log(`❌ Failed to process referral: ${error.message}`);
      }
    }

    console.log('\n🎉 All rewards processed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('📤 Disconnected from MongoDB');
  }
}

// Run the script
triggerRewards();
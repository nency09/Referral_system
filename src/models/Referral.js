const mongoose = require('mongoose');

const referralStatusEnum = [
  'PENDING',
  'SIGNED_UP',
  'VERIFIED',
  'PURCHASE_COMPLETED',
  'REWARDED',
  'REJECTED',
];

const rewardStatusEnum = ['PENDING', 'COMPLETED', 'FAILED'];

const referralSchema = new mongoose.Schema(
  {
    referrerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    referredUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    referralCodeUsed: {
      type: String,
      required: true,
      uppercase: true,
    },
    status: {
      type: String,
      enum: referralStatusEnum,
      default: 'SIGNED_UP',
    },
    rewardStatus: {
      type: String,
      enum: rewardStatusEnum,
      default: 'PENDING',
    },
    rewardAmount: {
      type: Number,
      default: 0,
    },
    signupIp: {
      type: String,
      required: true,
    },
    deviceFingerprint: {
      type: String,
      default: null,
    },
    metadata: {
      userAgent: String,
      platform: String,
      browser: String,
    },
    fraudScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isFraudulent: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for queries
referralSchema.index({ referrerUserId: 1, status: 1 });
referralSchema.index({ referredUserId: 1 }, { unique: true });
referralSchema.index({ referralCodeUsed: 1 });
referralSchema.index({ createdAt: -1 });
referralSchema.index({ signupIp: 1 });

module.exports = mongoose.model('Referral', referralSchema);

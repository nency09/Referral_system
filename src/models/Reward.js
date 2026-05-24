const mongoose = require('mongoose');

const rewardTypeEnum = ['CASH', 'WALLET', 'DISCOUNT', 'POINTS'];
const rewardStatusEnum = ['PENDING', 'COMPLETED', 'FAILED'];

const rewardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    referralId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Referral',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    rewardType: {
      type: String,
      enum: rewardTypeEnum,
      default: 'WALLET',
    },
    status: {
      type: String,
      enum: rewardStatusEnum,
      default: 'PENDING',
    },
    issuedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    failureReason: {
      type: String,
      default: null,
    },
    metadata: {
      type: Map,
      of: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
rewardSchema.index({ userId: 1, status: 1 });
rewardSchema.index({ referralId: 1 });
rewardSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Reward', rewardSchema);

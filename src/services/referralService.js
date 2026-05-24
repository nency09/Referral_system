const User = require('../models/User');
const Referral = require('../models/Referral');
const Reward = require('../models/Reward');
const fraudDetectionService = require('./fraudDetectionService');

/**
 * Referral Service
 * Handles all referral business logic
 */
class ReferralService {
  /**
   * Create a new referral
   */
  async createReferral(referralData) {
    const {
      referrerUserId,
      referredUserId,
      referralCode,
      signupIp,
      deviceFingerprint,
      metadata,
    } = referralData;

    // Validate referral
    const validation = await fraudDetectionService.validateReferral(
      referrerUserId,
      referredUserId,
      referralCode,
      signupIp
    );

    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // Calculate fraud score
    const fraudAnalysis = await fraudDetectionService.calculateFraudScore({
      referrerUserId,
      referredUserId,
      signupIp,
      deviceFingerprint,
    });

    // Create referral record
    const referral = await Referral.create({
      referrerUserId,
      referredUserId,
      referralCodeUsed: referralCode.toUpperCase(),
      status: 'SIGNED_UP',
      rewardStatus: 'PENDING',
      rewardAmount: 0,
      signupIp,
      deviceFingerprint,
      metadata,
      fraudScore: fraudAnalysis.score,
      isFraudulent: fraudAnalysis.isFraudulent,
      notes: fraudAnalysis.checks.join('; '),
    });

    // Update referrer's total referrals
    await User.findByIdAndUpdate(referrerUserId, {
      $inc: { totalReferrals: 1 },
    });

    return referral;
  }

  /**
   * Update referral status (e.g., when user verifies email or makes purchase)
   */
  async updateReferralStatus(referredUserId, newStatus) {
    const referral = await Referral.findOne({ referredUserId });

    if (!referral) {
      throw new Error('Referral not found');
    }

    // Prevent status downgrade
    const statusHierarchy = [
      'PENDING',
      'SIGNED_UP',
      'VERIFIED',
      'PURCHASE_COMPLETED',
      'REWARDED',
    ];

    const currentIndex = statusHierarchy.indexOf(referral.status);
    const newIndex = statusHierarchy.indexOf(newStatus);

    if (newIndex <= currentIndex && referral.status !== 'REJECTED') {
      throw new Error('Cannot downgrade referral status');
    }

    referral.status = newStatus;
    await referral.save();

    // Issue reward if applicable
    if (newStatus === 'PURCHASE_COMPLETED' && !referral.isFraudulent) {
      await this.issueReward(referral._id);
    }

    return referral;
  }

  /**
   * Issue reward for successful referral
   */
  async issueReward(referralId) {
    const referral = await Referral.findById(referralId);

    if (!referral) {
      throw new Error('Referral not found');
    }

    if (referral.rewardStatus === 'COMPLETED') {
      throw new Error('Reward already issued');
    }

    if (referral.isFraudulent) {
      throw new Error('Cannot issue reward for fraudulent referral');
    }

    const rewardAmount =
      parseInt(process.env.REFERRER_REWARD) || 200;

    try {
      // Create reward record
      const reward = await Reward.create({
        userId: referral.referrerUserId,
        referralId: referral._id,
        amount: rewardAmount,
        rewardType: 'WALLET',
        status: 'COMPLETED',
        issuedAt: new Date(),
        completedAt: new Date(),
      });

      // Update user's reward balance
      await User.findByIdAndUpdate(referral.referrerUserId, {
        $inc: {
          rewardBalance: rewardAmount,
          successfulReferrals: 1,
        },
      });

      // Update referral
      referral.rewardStatus = 'COMPLETED';
      referral.rewardAmount = rewardAmount;
      referral.status = 'REWARDED';
      await referral.save();

      return reward;
    } catch (error) {
      // Mark reward as failed
      referral.rewardStatus = 'FAILED';
      await referral.save();

      throw error;
    }
  }

  /**
   * Get referral dashboard data
   */
  async getReferralDashboard(userId) {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Get referral statistics
    const referrals = await Referral.find({ referrerUserId: userId })
      .populate('referredUserId', 'name email createdAt')
      .sort({ createdAt: -1 });

    const stats = {
      totalReferrals: user.totalReferrals,
      successfulReferrals: user.successfulReferrals,
      pendingReferrals: referrals.filter(
        (r) => r.status === 'SIGNED_UP' || r.status === 'VERIFIED'
      ).length,
      totalRewardsEarned: user.rewardBalance,
      referralCode: user.referralCode,
      referralLink: user.referralLink,
    };

    // Get referral history
    const history = referrals.map((r) => ({
      id: r._id,
      referredUser: {
        name: r.referredUserId?.name || 'Unknown',
        email: r.referredUserId?.email || 'Unknown',
      },
      status: r.status,
      rewardStatus: r.rewardStatus,
      rewardAmount: r.rewardAmount,
      createdAt: r.createdAt,
      isFraudulent: r.isFraudulent,
    }));

    return {
      stats,
      history,
    };
  }

  /**
   * Validate referral code
   */
  async validateReferralCode(referralCode) {
    const user = await User.findOne({
      referralCode: referralCode.toUpperCase(),
    });

    if (!user) {
      return {
        valid: false,
        message: 'Invalid referral code',
      };
    }

    return {
      valid: true,
      message: 'Valid referral code',
      referrer: {
        name: user.name,
        referralCode: user.referralCode,
      },
    };
  }

  /**
   * Get top referrers (leaderboard)
   */
  async getTopReferrers(limit = 10) {
    const topReferrers = await User.find({ role: 'user' })
      .sort({ successfulReferrals: -1, rewardBalance: -1 })
      .limit(limit)
      .select('name successfulReferrals rewardBalance createdAt');

    return topReferrers.map((user, index) => ({
      rank: index + 1,
      name: user.name,
      successfulReferrals: user.successfulReferrals,
      rewardBalance: user.rewardBalance,
      memberSince: user.createdAt,
    }));
  }

  /**
   * Get referral analytics (admin)
   */
  async getReferralAnalytics() {
    const totalReferrals = await Referral.countDocuments();
    const successfulReferrals = await Referral.countDocuments({
      status: 'REWARDED',
    });
    const pendingReferrals = await Referral.countDocuments({
      status: { $in: ['SIGNED_UP', 'VERIFIED', 'PURCHASE_COMPLETED'] },
    });
    const fraudulentReferrals = await Referral.countDocuments({
      isFraudulent: true,
    });

    const totalRewardsIssued = await Reward.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const conversionRate =
      totalReferrals > 0
        ? ((successfulReferrals / totalReferrals) * 100).toFixed(2)
        : 0;

    return {
      totalReferrals,
      successfulReferrals,
      pendingReferrals,
      fraudulentReferrals,
      totalRewardsIssued: totalRewardsIssued[0]?.total || 0,
      conversionRate: `${conversionRate}%`,
    };
  }
}

module.exports = new ReferralService();

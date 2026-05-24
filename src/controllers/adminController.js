const Referral = require('../models/Referral');
const Reward = require('../models/Reward');
const User = require('../models/User');
const referralService = require('../services/referralService');

/**
 * @desc    Get all referrals (admin)
 * @route   GET /api/admin/referrals
 * @access  Private/Admin
 */
exports.getAllReferrals = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    // Filter by status
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Filter by fraud
    if (req.query.fraudulent === 'true') {
      filter.isFraudulent = true;
    }

    const referrals = await Referral.find(filter)
      .populate('referrerUserId', 'name email referralCode')
      .populate('referredUserId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Referral.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        referrals,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get top referrers
 * @route   GET /api/admin/top-referrers
 * @access  Private/Admin
 */
exports.getTopReferrers = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const topReferrers = await referralService.getTopReferrers(limit);

    res.status(200).json({
      success: true,
      data: topReferrers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update reward status
 * @route   PATCH /api/admin/reward/:id
 * @access  Private/Admin
 */
exports.updateRewardStatus = async (req, res, next) => {
  try {
    const { status, failureReason } = req.body;

    const reward = await Reward.findById(req.params.id);

    if (!reward) {
      return res.status(404).json({
        success: false,
        message: 'Reward not found',
      });
    }

    reward.status = status;

    if (status === 'COMPLETED') {
      reward.completedAt = new Date();
    }

    if (status === 'FAILED' && failureReason) {
      reward.failureReason = failureReason;
    }

    await reward.save();

    res.status(200).json({
      success: true,
      data: reward,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get referral analytics
 * @route   GET /api/admin/analytics
 * @access  Private/Admin
 */
exports.getReferralAnalytics = async (req, res, next) => {
  try {
    const analytics = await referralService.getReferralAnalytics();

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update referral status
 * @route   PATCH /api/admin/referral/:id
 * @access  Private/Admin
 */
exports.updateReferralStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    const referral = await Referral.findById(req.params.id);

    if (!referral) {
      return res.status(404).json({
        success: false,
        message: 'Referral not found',
      });
    }

    referral.status = status;

    if (notes) {
      referral.notes = notes;
    }

    await referral.save();

    // Issue reward if status is PURCHASE_COMPLETED
    if (status === 'PURCHASE_COMPLETED' && !referral.isFraudulent) {
      await referralService.issueReward(referral._id);
    }

    res.status(200).json({
      success: true,
      data: referral,
    });
  } catch (error) {
    next(error);
  }
};

const referralService = require('../services/referralService');
const User = require('../models/User');

/**
 * @desc    Get my referral code
 * @route   GET /api/referral/my-code
 * @access  Private
 */
exports.getMyReferralCode = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        referralCode: user.referralCode,
        referralLink: user.referralLink,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get referral dashboard
 * @route   GET /api/referral/dashboard
 * @access  Private
 */
exports.getReferralDashboard = async (req, res, next) => {
  try {
    const dashboard = await referralService.getReferralDashboard(req.user.id);

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get referral history
 * @route   GET /api/referral/history
 * @access  Private
 */
exports.getReferralHistory = async (req, res, next) => {
  try {
    const dashboard = await referralService.getReferralDashboard(req.user.id);

    res.status(200).json({
      success: true,
      data: dashboard.history,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Validate referral code
 * @route   POST /api/referral/validate
 * @access  Public
 */
exports.validateReferralCode = async (req, res, next) => {
  try {
    const { referralCode } = req.body;

    const validation = await referralService.validateReferralCode(referralCode);

    res.status(200).json({
      success: true,
      data: validation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Apply referral code (for existing users)
 * @route   POST /api/referral/apply
 * @access  Private
 */
exports.applyReferralCode = async (req, res, next) => {
  try {
    const { referralCode } = req.body;
    const user = await User.findById(req.user.id);

    // Check if user already has a referrer
    if (user.referredBy) {
      return res.status(400).json({
        success: false,
        message: 'You have already been referred by someone',
      });
    }

    // Find referrer
    const referrer = await User.findOne({
      referralCode: referralCode.toUpperCase(),
    });

    if (!referrer) {
      return res.status(404).json({
        success: false,
        message: 'Invalid referral code',
      });
    }

    // Prevent self-referral
    if (referrer._id.toString() === user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot refer yourself',
      });
    }

    // Update user
    user.referredBy = referrer._id;
    await user.save();

    // Create referral record
    const { getClientIp, getDeviceFingerprint, getRequestMetadata } = require('../utils/ipHelper');
    
    await referralService.createReferral({
      referrerUserId: referrer._id,
      referredUserId: user._id,
      referralCode: referralCode.toUpperCase(),
      signupIp: getClientIp(req),
      deviceFingerprint: getDeviceFingerprint(req),
      metadata: getRequestMetadata(req),
    });

    res.status(200).json({
      success: true,
      message: 'Referral code applied successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get leaderboard
 * @route   GET /api/referral/leaderboard
 * @access  Public
 */
exports.getLeaderboard = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = await referralService.getTopReferrers(limit);

    res.status(200).json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

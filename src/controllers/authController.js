const User = require('../models/User');
const referralService = require('../services/referralService');
const { sendTokenResponse } = require('../utils/jwt');
const { getClientIp, getDeviceFingerprint, getRequestMetadata } = require('../utils/ipHelper');

/**
 * @desc    Register user
 * @route   POST /api/auth/register
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, referralCode } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    // Handle referral if code provided
    if (referralCode && referralCode.trim() !== '') {
      try {
        // Find referrer by code
        const referrer = await User.findOne({
          referralCode: referralCode.toUpperCase(),
        });

        if (referrer) {
          // Prevent self-referral
          if (referrer._id.toString() !== user._id.toString()) {
            // Update user's referredBy field
            user.referredBy = referrer._id;
            await user.save();

            // Create referral record
            await referralService.createReferral({
              referrerUserId: referrer._id,
              referredUserId: user._id,
              referralCode: referralCode.toUpperCase(),
              signupIp: getClientIp(req),
              deviceFingerprint: getDeviceFingerprint(req),
              metadata: getRequestMetadata(req),
            });
          }
        }
      } catch (error) {
        // Log error but don't fail registration
        console.error('Referral creation error:', error.message);
      }
    }

    // Send token response
    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user with password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Send token response
    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user / clear cookie
 * @route   POST /api/auth/logout
 * @access  Private
 */
exports.logout = async (req, res, next) => {
  try {
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true,
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

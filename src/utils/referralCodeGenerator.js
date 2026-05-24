const { customAlphabet } = require('nanoid');

// Custom alphabet without confusing characters (0, O, I, l, 1)
const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);

/**
 * Generate a unique referral code
 * Format: PREFIX + NAME_PART + RANDOM
 * Example: RUTVI1234, USERX7821
 */
const generateReferralCode = async (userName) => {
  const prefix = process.env.REFERRAL_CODE_PREFIX || '';
  const maxAttempts = 10;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    // Extract first 4-5 letters from name (uppercase, remove spaces)
    const namePart = userName
      .replace(/[^a-zA-Z]/g, '')
      .toUpperCase()
      .substring(0, 5);

    // Generate random part
    const randomPart = nanoid();

    // Combine parts
    const referralCode = `${prefix}${namePart}${randomPart}`.substring(0, 12);

    // Check if code already exists - use dynamic import to avoid circular dependency
    try {
      const User = require('../models/User');
      const existingUser = await User.findOne({ referralCode });

      if (!existingUser) {
        return referralCode;
      }
    } catch (error) {
      // If model not ready yet, just return the code
      return referralCode;
    }
  }

  // Fallback: fully random code
  return `${prefix}${nanoid()}${nanoid()}`.substring(0, 12);
};

/**
 * Validate referral code format
 */
const isValidReferralCode = (code) => {
  if (!code || typeof code !== 'string') {
    return false;
  }

  // Check length (6-12 characters)
  if (code.length < 6 || code.length > 12) {
    return false;
  }

  // Check if alphanumeric
  return /^[A-Z0-9]+$/.test(code);
};

module.exports = {
  generateReferralCode,
  isValidReferralCode,
};

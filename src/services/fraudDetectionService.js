const User = require('../models/User');
const Referral = require('../models/Referral');

/**
 * Fraud Detection Service
 * Implements multiple fraud prevention checks
 */
class FraudDetectionService {
  /**
   * Calculate fraud score for a referral
   */
  async calculateFraudScore(referralData) {
    let score = 0;
    const checks = [];

    // Check 1: Same IP address abuse
    const sameIpCount = await Referral.countDocuments({
      signupIp: referralData.signupIp,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Last 24 hours
    });

    if (sameIpCount > 3) {
      score += 30;
      checks.push('Multiple signups from same IP');
    }

    // Check 2: Same device fingerprint
    if (referralData.deviceFingerprint) {
      const sameDeviceCount = await Referral.countDocuments({
        deviceFingerprint: referralData.deviceFingerprint,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Last 7 days
      });

      if (sameDeviceCount > 2) {
        score += 25;
        checks.push('Multiple signups from same device');
      }
    }

    // Check 3: Rapid referrals from same referrer
    const recentReferrals = await Referral.countDocuments({
      referrerUserId: referralData.referrerUserId,
      createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) }, // Last hour
    });

    if (recentReferrals > 5) {
      score += 20;
      checks.push('Too many referrals in short time');
    }

    // Check 4: Check if referred user email is similar to referrer
    const referrer = await User.findById(referralData.referrerUserId);
    const referred = await User.findById(referralData.referredUserId);

    if (referrer && referred) {
      const similarity = this.calculateEmailSimilarity(
        referrer.email,
        referred.email
      );
      if (similarity > 0.7) {
        score += 25;
        checks.push('Similar email addresses');
      }
    }

    return {
      score: Math.min(score, 100),
      isFraudulent: score >= 50,
      checks,
    };
  }

  /**
   * Validate referral before creation
   */
  async validateReferral(referrerUserId, referredUserId, referralCode, ip) {
    const errors = [];

    // Check 1: Self-referral prevention
    if (referrerUserId.toString() === referredUserId.toString()) {
      errors.push('Cannot refer yourself');
    }

    // Check 2: Duplicate referral prevention
    const existingReferral = await Referral.findOne({ referredUserId });
    if (existingReferral) {
      errors.push('User has already been referred');
    }

    // Check 3: IP abuse check
    const ipReferrals = await Referral.countDocuments({
      signupIp: ip,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (ipReferrals >= 5) {
      errors.push('Too many referrals from this IP address');
    }

    // Check 4: Referrer exists and is verified
    const referrer = await User.findById(referrerUserId);
    if (!referrer) {
      errors.push('Invalid referrer');
    }

    // Check 5: Referral code matches
    if (referrer && referrer.referralCode !== referralCode.toUpperCase()) {
      errors.push('Invalid referral code');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Check if email addresses are similar (potential fraud)
   */
  calculateEmailSimilarity(email1, email2) {
    const username1 = email1.split('@')[0].toLowerCase();
    const username2 = email2.split('@')[0].toLowerCase();

    // Simple Levenshtein distance
    const distance = this.levenshteinDistance(username1, username2);
    const maxLength = Math.max(username1.length, username2.length);

    return 1 - distance / maxLength;
  }

  /**
   * Levenshtein distance algorithm
   */
  levenshteinDistance(str1, str2) {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Check rate limiting for referral actions
   */
  async checkRateLimit(userId, action, windowMs = 60000, maxAttempts = 10) {
    // This would typically use Redis for production
    // For now, using MongoDB with TTL
    const recentActions = await Referral.countDocuments({
      referrerUserId: userId,
      createdAt: { $gte: new Date(Date.now() - windowMs) },
    });

    return {
      allowed: recentActions < maxAttempts,
      remaining: Math.max(0, maxAttempts - recentActions),
    };
  }
}

module.exports = new FraudDetectionService();

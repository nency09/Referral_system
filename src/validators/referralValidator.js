const { body, param, validationResult } = require('express-validator');

/**
 * Validation middleware wrapper
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Validate referral code
 */
exports.validateReferralCode = [
  body('referralCode')
    .trim()
    .notEmpty()
    .withMessage('Referral code is required')
    .toUpperCase()
    .isLength({ min: 6, max: 12 })
    .withMessage('Invalid referral code format')
    .matches(/^[A-Z0-9]+$/)
    .withMessage('Referral code must be alphanumeric'),

  validate,
];

/**
 * Apply referral code validation
 */
exports.applyReferralValidation = [
  body('referralCode')
    .trim()
    .notEmpty()
    .withMessage('Referral code is required')
    .toUpperCase()
    .isLength({ min: 6, max: 12 })
    .withMessage('Invalid referral code format'),

  validate,
];

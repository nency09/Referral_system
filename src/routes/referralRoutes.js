const express = require('express');
const {
  getMyReferralCode,
  getReferralDashboard,
  getReferralHistory,
  validateReferralCode,
  applyReferralCode,
  getLeaderboard,
} = require('../controllers/referralController');
const { protect } = require('../middleware/auth');
const {
  validateReferralCode: validateCodeMiddleware,
  applyReferralValidation,
} = require('../validators/referralValidator');
const { referralLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/my-code', protect, getMyReferralCode);
router.get('/dashboard', protect, getReferralDashboard);
router.get('/history', protect, getReferralHistory);
router.post(
  '/validate',
  referralLimiter,
  validateCodeMiddleware,
  validateReferralCode
);
router.post(
  '/apply',
  protect,
  applyReferralValidation,
  applyReferralCode
);
router.get('/leaderboard', getLeaderboard);

module.exports = router;

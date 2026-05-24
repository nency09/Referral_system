const express = require('express');
const {
  getAllReferrals,
  getTopReferrers,
  updateRewardStatus,
  getReferralAnalytics,
  updateReferralStatus,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/referrals', getAllReferrals);
router.get('/top-referrers', getTopReferrers);
router.get('/analytics', getReferralAnalytics);
router.patch('/reward/:id', updateRewardStatus);
router.patch('/referral/:id', updateReferralStatus);

module.exports = router;

const express = require('express');
const { getGlobalImpact, getRestaurantAnalytics, getCommunityImpact } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/impact', protect, getGlobalImpact);
router.get('/community', protect, getCommunityImpact);
router.get('/restaurant', protect, authorize('restaurant'), getRestaurantAnalytics);

module.exports = router;

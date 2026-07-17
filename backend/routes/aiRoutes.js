const express = require('express');
const { predictDemand, getWasteTips, getWeeklyReport, suggestDonationTimes } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Secure AI endpoints

router.get('/predictions/demand', predictDemand);
router.get('/predictions/times', suggestDonationTimes);
router.get('/tips/restaurant', authorize('restaurant'), getWasteTips);
router.get('/reports/weekly', authorize('restaurant'), getWeeklyReport);

module.exports = router;

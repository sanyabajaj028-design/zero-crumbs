const express = require('express');
const { donateFood, getHouseholdDonations, cancelDonation } = require('../controllers/householdController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('household'));

router.post('/donate', donateFood);
router.get('/donations', getHouseholdDonations);
router.put('/donations/:id/cancel', cancelDonation);

module.exports = router;

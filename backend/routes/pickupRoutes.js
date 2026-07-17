const express = require('express');
const { reserveFood, completePickup, getMyPickups } = require('../controllers/pickupController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Both operations require an authenticated NGO Receiver or Open Volunteer Transporter
router.use(protect);

router.get('/', authorize('ngo_receiver', 'open_volunteer'), getMyPickups);
router.post('/:foodId/reserve', authorize('ngo_receiver', 'open_volunteer'), reserveFood);
router.post('/:foodId/complete', authorize('ngo_receiver', 'open_volunteer'), completePickup);

module.exports = router;

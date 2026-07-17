const express = require('express');
const { getNearbyUsers, getNearbyFood } = require('../controllers/matchController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Require valid JWT to perform map searches to prevent data scraping
router.use(protect);

// Match roles (Restaurants looking for Volunteers/NGOs to broadcast to)
router.get('/users', authorize('restaurant', 'ngo', 'admin'), getNearbyUsers);

// Match food (All platforms checking the map)
router.get('/food', authorize('ngo', 'volunteer', 'admin', 'restaurant', 'household'), getNearbyFood);

module.exports = router;

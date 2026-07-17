const express = require('express');
const { getDonationsByCity, getDonationDetails } = require('../controllers/donationController');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Only entities operating as Receivers or Observers can view the Grid.
router.get('/city/:cityName', authorize('ngo_receiver', 'open_volunteer', 'public_user', 'admin'), getDonationsByCity);

// Specific drop access 
router.get('/:id', authorize('ngo_receiver', 'open_volunteer', 'admin'), getDonationDetails);

module.exports = router;

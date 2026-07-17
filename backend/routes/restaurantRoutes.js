const express = require('express');
const { uploadFood, getMyDonations, updateDonation, deleteDonation } = require('../controllers/restaurantController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes below this middleware are protected and require the 'restaurant' role
router.use(protect);
router.use(authorize('restaurant'));

router.route('/donations')
  .post(uploadFood)
  .get(getMyDonations);

router.route('/donations/:id')
  .put(updateDonation)
  .delete(deleteDonation);

module.exports = router;

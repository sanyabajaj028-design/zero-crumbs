const express = require('express');
const { getAllUsers, getAllDonations, deleteDonation, getSystemMetrics, toggleUserStatus } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Completely lock down the router to Admins ONLY
router.use(protect);
router.use(authorize('admin'));

router.get('/metrics', getSystemMetrics);
router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/donations', getAllDonations);
router.delete('/donations/:id', deleteDonation);

module.exports = router;

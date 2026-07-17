const express = require('express');
const { getNearbyFridges, createFridge } = require('../controllers/fridgeController');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/nearby', getNearbyFridges);

// Strictly protect creation interface
router.post('/', authorize('admin'), createFridge);

module.exports = router;

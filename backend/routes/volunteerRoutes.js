const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(verifyToken);
router.use(verifyRole('volunteer'));

router.get('/', (req, res) => {
  res.json({ message: 'volunteer API route (Protected)' });
});

module.exports = router;

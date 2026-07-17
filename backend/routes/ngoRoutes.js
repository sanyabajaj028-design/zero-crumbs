const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(verifyToken);
router.use(verifyRole('ngo'));

router.get('/', (req, res) => {
  res.json({ message: 'ngo API route (Protected)' });
});

module.exports = router;

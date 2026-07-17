const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const { verifyToken } = require('../middleware/authMiddleware');

// @route   POST /api/upload
// @desc    Upload image to external CDN and return secure URI
// @access  Private (Restaurant / Household)
router.post('/', verifyToken, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image detected in payload.' });
    }
    
    // Return absolute decoupled CDN URL
    res.status(200).json({ success: true, url: req.file.path });
  } catch (err) {
    res.status(500).json({ success: false, error: `Upload Engine Error: ${err.message}` });
  }
});

module.exports = router;

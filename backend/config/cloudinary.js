const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Requires .env variables, gracefully falls back to placeholders to prevent fatal crashes if env missing
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo_zerocrumbs',
  api_key: process.env.CLOUDINARY_API_KEY || '000000000',
  api_secret: process.env.CLOUDINARY_API_SECRET || '000000000'
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'zerocrumbs_production',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    transformation: [{ width: 1000, height: 1000, crop: 'limit', quality: 'auto:good' }] // Native compression & limits
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB structural limit
});

module.exports = { cloudinary, upload };

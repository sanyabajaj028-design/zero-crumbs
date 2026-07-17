const cloudinary = require('cloudinary').v2;
require('dotenv').config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log(`Pinging Cloudinary Cloud: ${process.env.CLOUDINARY_CLOUD_NAME}...`);

cloudinary.api.ping(function (error, result) {
  if (error) {
    console.error("❌ Cloudinary connection failed:", error.message || error);
    process.exit(1);
  } else {
    console.log("✅ Cloudinary connection successful!", result);
    process.exit(0);
  }
});

const mongoose = require('mongoose');
const PickupRequest = require('./models/PickupRequest');
const FoodDonation = require('./models/FoodDonation');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/zerocrumbs';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log("Connected to MongoDB for orphaned reservation cleanup.");
    
    const orphans = await PickupRequest.find({ ngoID: null, volunteerID: null });
    console.log(`Found ${orphans.length} broken reservations.`);
    
    for (let p of orphans) {
        await FoodDonation.findByIdAndUpdate(p.donationID, { status: 'available' });
        await PickupRequest.findByIdAndDelete(p._id);
        console.log(`Reverted donation ${p.donationID} back to available.`);
    }
    
    console.log("Cleanup complete.");
    process.exit(0);
  })
  .catch(err => {
    console.error("DB Error:", err);
    process.exit(1);
  });

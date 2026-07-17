const mongoose = require('mongoose');

const impactAnalyticsSchema = new mongoose.Schema({
  userID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true, // One analytics document per user/restaurant/ngo
  },
  totalDonations: {
    type: Number,
    default: 0,
  },
  totalMealsProvided: {
    type: Number,
    default: 0, // Roughly 1 kg food = 2 meals usually
  },
  carbonSavedKg: {
    type: Number,
    default: 0, // Approx 2.5kg CO2e per 1kg of wasted food usually
  },
  foodSavedKg: {
    type: Number,
    default: 0,
  }
}, {
  timestamps: true
});

// Index for getting global leaderboard or top impact makers
impactAnalyticsSchema.index({ foodSavedKg: -1 });
impactAnalyticsSchema.index({ carbonSavedKg: -1 });

module.exports = mongoose.model('ImpactAnalytics', impactAnalyticsSchema);

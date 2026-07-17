const mongoose = require('mongoose');

const pickupRequestSchema = new mongoose.Schema({
  donationID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation',
    required: true,
  },
  volunteerID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Volunteer who accepted the pickup
  },
  ngoID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // NGO receiving the food
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_transit', 'completed', 'cancelled'],
    default: 'pending',
  },
  pickupTime: {
    type: Date,
  },
  dropoffTime: {
    type: Date,
  },
  notes: {
    type: String,
  }
}, {
  timestamps: true
});

// Index for optimizing queries for specific volunteers or NGOs
pickupRequestSchema.index({ volunteerID: 1 });
pickupRequestSchema.index({ ngoID: 1 });
pickupRequestSchema.index({ donationID: 1 });

module.exports = mongoose.model('PickupRequest', pickupRequestSchema);

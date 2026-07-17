const mongoose = require('mongoose');

const foodDonationSchema = new mongoose.Schema({
  foodName: {
    type: String,
    required: true,
    trim: true,
  },
  quantity: {
    type: String, // e.g., '10 kgs', '50 meals'
    required: true,
  },
  providerID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the Restaurant who uploaded
    required: true,
  },
  // GeoJSON for location-based search (copied from provider or custom dropoff)
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    }
  },
  expiryTime: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['available', 'reserved', 'picked_up', 'completed', 'expired', 'FRIDGE_DROP'],
    default: 'available',
  },
  city: {
    type: String,
    trim: true,
  },
  foodImage: {
    type: String, 
  },
  notes: {
    type: String, 
    trim: true,
  },
  shelfLife: {
    type: Number, // In hours based on user's assessment or automated rules
  },
  storageType: {
    type: String, // 'hot', 'cold', 'room_temperature'
    enum: ['hot', 'cold', 'room_temperature', 'frozen', 'unspecified'],
    default: 'unspecified'
  },
  pickupTime: {
    type: Date, // Explicit marking by volunteer
  },
  dropoffTime: {
    type: Date, // Explicit marking by volunteer
  },
  safetyStatus: {
    type: String,
    enum: ['safe', 'warning', 'critical', 'spoiled'],
    default: 'safe'
  }
}, {
  timestamps: true // Automatically manages createdAt and updatedAt
});

// Create 2dsphere index on location to easily find nearby food
foodDonationSchema.index({ location: '2dsphere' });
// Index status for fast querying of available food
foodDonationSchema.index({ status: 1 });

module.exports = mongoose.model('FoodDonation', foodDonationSchema);

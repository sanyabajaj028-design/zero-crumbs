const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['restaurant_donor', 'household_donor', 'ngo_receiver', 'open_volunteer', 'public_user', 'admin', 'community_fridge', 'restaurant', 'household', 'ngo', 'volunteer'],
    required: true,
  },
  city: {
    type: String,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
  },
  address: {
    type: String,
  },
  // GeoJSON for location-based search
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
  // Optional specific fields (e.g., license for NGO/Restaurant)
  documentVerified: {
    type: Boolean,
    default: false,
  },
  // Global Platform Access flag overriding normal JWT resolutions natively
  isActive: {
    type: Boolean,
    default: true,
  }
}, {
  timestamps: true
});

// Create 2dsphere index on location for geospatial queries
userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);

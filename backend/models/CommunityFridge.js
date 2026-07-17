const mongoose = require('mongoose');

const fridgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  address: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
    trim: true,
    index: true // Massively accelerates city-based location queries
  },
  // GeoJSON
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  capacity: {
    type: String, // e.g., "50 kg", "Large Commercial Grade"
  },
  contactPerson: {
    name: String,
    phone: String,
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

fridgeSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('CommunityFridge', fridgeSchema);

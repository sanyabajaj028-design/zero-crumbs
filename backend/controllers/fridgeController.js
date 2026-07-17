const CommunityFridge = require('../models/CommunityFridge');

// @desc    Geolocate mathematically closest Community Fridges to a coordinate pair
// @route   GET /api/fridges/nearby?lat=...&lng=...
// @access  Public / Application Core
exports.getNearbyFridges = async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, error: 'Latitude and Longitude geometries missing.' });
    }

    // $near geometry mathematically calculates the physical spherical distance using WGS84 mapping coordinates natively.
    const fridges = await CommunityFridge.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: 15000 // Look within 15 km
        }
      },
      isActive: true
    });

    res.status(200).json({ success: true, count: fridges.length, data: fridges });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Deploy a new Fixed Fridge Zone
// @route   POST /api/fridges
// @access  Private (Admin Only)
exports.createFridge = async (req, res) => {
  try {
    const fridge = await CommunityFridge.create(req.body);
    res.status(201).json({ success: true, data: fridge });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

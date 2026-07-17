const User = require('../models/User');
const FoodDonation = require('../models/FoodDonation');

/**
 * Helper to calculate precise haversine distance in KM
 */
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * @desc    Find nearest users by role (e.g., NGOs or Volunteers) within a given radius
 * @route   GET /api/match/users?role=ngo&lng=-73.9&lat=40.7&radius=10
 * @access  Private (Restaurants looking for NGOs, or NGOs looking for Volunteers)
 */
exports.getNearbyUsers = async (req, res) => {
  try {
    const { role, lng, lat, radius } = req.query;

    if (!role || !lng || !lat) {
      return res.status(400).json({ success: false, error: 'Please provide role, lng, and lat parameters.' });
    }

    // Default radius to 10km if not provided
    const radiusInKm = parseFloat(radius) || 10;
    const radiusInMeters = radiusInKm * 1000;

    const nearbyUsers = await User.find({
      role: role.toLowerCase(),
      documentVerified: true, // Assuming we only match with verified users
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radiusInMeters
        }
      }
    }).select('-password'); // Exclude passwords from response

    res.status(200).json({
      success: true,
      count: nearbyUsers.length,
      radius: `${radiusInKm} km`,
      data: nearbyUsers
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * @desc    Find nearest available surplus food
 * @route   GET /api/match/food?lng=-73.9&lat=40.7&radius=5
 * @access  Private (NGOs and Volunteers looking for food)
 */
exports.getNearbyFood = async (req, res) => {
  try {
    const { lng, lat, radius } = req.query;

    if (!lng || !lat) {
      return res.status(400).json({ success: false, error: 'Please provide lng and lat parameters.' });
    }

    const radiusInKm = parseFloat(radius) || 5; 
    const radiusInMeters = radiusInKm * 1000;

    const nearbyFood = await FoodDonation.find({
      status: 'available',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radiusInMeters
        }
      }
    }).populate('providerID', 'name email phone role'); // Natively fetch the role for the UI

    // Post-filter logic: Overrule user's radius if a node is Household. Force strict 5km bounding to prioritize extreme proximity pickups over global pickups.
    const filteredFood = nearbyFood.filter(donation => {
      if (donation.providerID?.role === 'household') {
         const dist = getDistance(parseFloat(lat), parseFloat(lng), donation.location.coordinates[1], donation.location.coordinates[0]);
         return dist <= 5;
      }
      return true; // Restaurants keep the full requested radius
    });

    res.status(200).json({
      success: true,
      count: filteredFood.length,
      radius: `${radiusInKm} km`,
      data: filteredFood
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

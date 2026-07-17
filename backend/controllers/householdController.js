const FoodDonation = require('../models/FoodDonation');

// @desc    Upload small batch food donation from household
// @route   POST /api/household/donate
// @access  Private (Household)
exports.donateFood = async (req, res) => {
  try {
    const { foodType, foodName, quantity, cookingTime, location, foodImage, notes, storageType, shelfLife } = req.body;

    // Validate required fields
    if (!foodName || !quantity || !cookingTime || !location) {
      return res.status(400).json({ success: false, error: 'Please provide all required fields (foodName, quantity, cookingTime, location).' });
    }

    // Process Location string "lat, lng" into GeoJSON
    let formattedLocation = undefined;
    if (location && typeof location === 'string') {
      const parts = location.split(',');
      if (parts.length === 2) {
        const latStr = parts[0].trim();
        const lngStr = parts[1].trim();
        formattedLocation = {
          type: 'Point',
          coordinates: [parseFloat(lngStr), parseFloat(latStr)]
        };
      }
    }

    // Verify location
    if (!formattedLocation) {
        return res.status(400).json({ success: false, error: 'Invalid location format. Expected "lat, lng"' });
    }

    // Auto-calculate safe consumption expiry
    const preparedTime = new Date(cookingTime);
    let expiryDate = new Date(preparedTime);
    if (foodType === 'Home Cooked') {
      expiryDate.setHours(expiryDate.getHours() + 12);
    } else {
      // Packed or other defaults to 48 hours relative safe zone
      expiryDate.setHours(expiryDate.getHours() + 48);
    }

    // Modify Notes to cleanly embed the SMALL_BATCH tag implicitly requested
    const finalNotes = notes ? `[SMALL_BATCH] ${notes}` : `[SMALL_BATCH] Household donation.`;

    // Finalize quantity text format
    const finalQuantity = `${quantity} servings`;

    // Commit to matrix
    const donation = await FoodDonation.create({
      foodName,
      quantity: finalQuantity,
      providerID: req.user.id,
      location: formattedLocation,
      expiryTime: expiryDate,
      foodImage: foodImage || '',
      notes: finalNotes,
      storageType: storageType || 'room_temperature',
      shelfLife: shelfLife || 12,
      status: req.body.fridgeDrop ? 'FRIDGE_DROP' : 'available'
    });

    res.status(201).json({
      success: true,
      data: donation
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get user's donations
// @route   GET /api/household/donations
// @access  Private
exports.getHouseholdDonations = async (req, res) => {
  try {
    const donations = await FoodDonation.find({ providerID: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: donations.length, data: donations });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Cancel/Retract donation
// @route   PUT /api/household/donations/:id/cancel
// @access  Private
exports.cancelDonation = async (req, res) => {
  try {
    const donation = await FoodDonation.findOne({ _id: req.params.id, providerID: req.user.id });
    if (!donation) return res.status(404).json({ success: false, error: 'Donation not found.' });
    if (donation.status !== 'available') return res.status(400).json({ success: false, error: 'Only available listings can be cancelled. Volunteers may have already claimed this.' });
    
    // Explicit expiry marking mimicking cancellation.
    donation.status = 'expired'; 
    donation.notes = `${donation.notes} [CANCELLED_BY_HOST]`;
    await donation.save();
    
    res.status(200).json({ success: true, data: donation });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

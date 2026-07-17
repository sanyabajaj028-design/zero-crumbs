const FoodDonation = require('../models/FoodDonation');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Upload new surplus food
// @route   POST /api/restaurant/donations
// @access  Private/Restaurant
exports.uploadFood = async (req, res) => {
  try {
    const { foodName, quantity, expiryTime, coordinates, notes, shelfLife, storageType, foodImage } = req.body;

    if (!foodName || !quantity || !expiryTime || !coordinates || !Array.isArray(coordinates)) {
      return res.status(400).json({ success: false, error: 'Please provide all required fields including a valid coordinates array' });
    }

    const donation = await FoodDonation.create({
      foodName,
      quantity,
      providerID: req.user.id,
      location: { type: 'Point', coordinates },
      expiryTime,
      notes,
      shelfLife,
      storageType: storageType || 'unspecified',
      foodImage: foodImage || '',
      status: req.body.fridgeDrop ? 'FRIDGE_DROP' : 'available'
    });

    // 1. Find nearby NGOs & Volunteers within 10km who should be notified
    const radiusInMeters = 10000;
    const nearbyUsers = await User.find({
      role: { $in: ['ngo', 'volunteer'] },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates },
          $maxDistance: radiusInMeters
        }
      }
    });

    // 2. Create Notifications and Emit via Socket.io
    const io = req.app.get('io');
    
    if (nearbyUsers.length > 0 && io) {
      const notifications = nearbyUsers.map(u => ({
        recipient: u._id,
        title: 'New Food Alert!',
        message: `${quantity} of ${foodName} is available nearby.`,
        type: 'food_alert',
        relatedData: { foodId: donation._id }
      }));

      await Notification.insertMany(notifications);

      // Emit real-time event to their specific rooms
      nearbyUsers.forEach(u => {
        io.to(u._id.toString()).emit('newNotification', {
          title: 'New Food Alert!',
          message: `${quantity} of ${foodName} is available nearby.`,
          type: 'food_alert',
          foodId: donation._id
        });
      });
    }

    res.status(201).json({ success: true, countNotified: nearbyUsers.length, data: donation });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get all donations for the logged-in restaurant
// @route   GET /api/restaurant/donations
// @access  Private/Restaurant
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await FoodDonation.find({ providerID: req.user.id }).sort('-createdAt');
    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
// @desc    Update a specific donation
// @route   PUT /api/restaurant/donations/:id
// @access  Private/Restaurant
exports.updateDonation = async (req, res) => {
  try {
    let donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ success: false, error: 'Donation not found' });
    }

    // Make sure user owns the donation
    if (donation.providerID.toString() !== req.user.id) {
      return res.status(401).json({ success: false, error: 'Not authorized to update this donation' });
    }

    const { foodName, quantity, expiryTime, notes } = req.body;
    
    donation = await FoodDonation.findByIdAndUpdate(
      req.params.id, 
      { foodName, quantity, expiryTime, notes }, 
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: donation });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Delete a specific donation
// @route   DELETE /api/restaurant/donations/:id
// @access  Private/Restaurant
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ success: false, error: 'Donation not found' });
    }

    // Make sure user owns the donation
    if (donation.providerID.toString() !== req.user.id) {
      return res.status(401).json({ success: false, error: 'Not authorized to delete this donation' });
    }

    // Usually can only delete if available
    if (donation.status !== 'available') {
      return res.status(400).json({ success: false, error: `Cannot delete a donation that is ${donation.status}` });
    }

    await donation.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

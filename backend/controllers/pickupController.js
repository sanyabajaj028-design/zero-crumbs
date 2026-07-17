const FoodDonation = require('../models/FoodDonation');
const PickupRequest = require('../models/PickupRequest');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Volunteer accepts food and reserves it
// @route   POST /api/pickups/:foodId/reserve
// @access  Private (Volunteer / NGO)
exports.reserveFood = async (req, res) => {
  try {
    // 1. ATOMIC TRANSACTION: Only update if it is STRICTLY 'available'
    // This forcibly prevents the Concurrency Race Condition if two users click at EXACTLY the same MS 
    const donation = await FoodDonation.findOneAndUpdate(
       { _id: req.params.foodId, status: 'available' },
       { status: 'reserved' },
       { new: true } // Returns the newly updated document
    );
    
    if (!donation) {
       // If it fails to find an 'available' doc with this ID, it means it doesn't exist OR someone else beat them to it microseconds ago.
       const checkExists = await FoodDonation.findById(req.params.foodId);
       if (!checkExists) return res.status(404).json({ success: false, error: 'Food donation not found' });
       return res.status(400).json({ success: false, error: 'Donation already reserved or unavailable. Route assigned to another operator.' });
    }

    // 2. Create Pickup Request Log natively
    const pickup = await PickupRequest.create({
      donationID: donation._id,
      volunteerID: req.user.role === 'open_volunteer' ? req.user.id : null,
      ngoID: req.user.role === 'ngo_receiver' ? req.user.id : null, 
      status: 'accepted'
    });

    // 3. Immutably Log Event
    await AuditLog.create({
      userId: req.user.id,
      action: 'RESERVED_FOOD',
      donationId: donation._id,
      metadata: { newStatus: 'reserved', role: req.user.role }
    });

    // 4. Notify the Restaurant that food is reserved
    const io = req.app.get('io');
    if (io) {
      const message = `A ${req.user.role} has accepted to pick up ${donation.quantity} of ${donation.foodName}.`;
      
      await Notification.create({
        recipient: donation.providerID,
        title: 'Food Reserved!',
        message: message,
        type: 'pickup_assigned',
        relatedData: { foodId: donation._id }
      });

      io.to(donation.providerID.toString()).emit('newNotification', {
        title: 'Food Reserved!',
        message: message,
        type: 'pickup_assigned',
        foodId: donation._id
      });
    }

    res.status(200).json({ success: true, data: { donation, pickup } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Mark food delivery as completed
// @route   POST /api/pickups/:foodId/complete
// @access  Private (Volunteer / NGO)
exports.completePickup = async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.foodId);
    
    if (!donation) {
      return res.status(404).json({ success: false, error: 'Food donation not found' });
    }

    if (donation.status !== 'reserved') {
      return res.status(400).json({ success: false, error: 'Food must be reserved before it can be completed' });
    }

    // Mark Food as Completed
    donation.status = 'completed';
    await donation.save();

    // Update Pickup Log
    const pickup = await PickupRequest.findOneAndUpdate(
      { donationID: donation._id, status: { $ne: 'completed' } },
      { status: 'completed', dropoffTime: Date.now() },
      { new: true }
    );

    // Write to Audit Ledger
    await AuditLog.create({
      userId: req.user.id,
      action: 'MARKED_DELIVERED',
      donationId: donation._id,
      metadata: { newStatus: 'completed' }
    });

    // Notify original restaurant
    const io = req.app.get('io');
    if (io) {
      const message = `Success! ${donation.foodName} has been successfully delivered/picked up.`;
      await Notification.create({
        recipient: donation.providerID,
        title: 'Donation Completed 🌿',
        message: message,
        type: 'system',
        relatedData: { foodId: donation._id }
      });

      io.to(donation.providerID.toString()).emit('newNotification', {
        title: 'Donation Completed 🌿',
        message: message,
        type: 'system'
      });
    }

    res.status(200).json({ success: true, data: { donation, pickup } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get all active/completed pickups assigned to the logged-in volunteer or NGO
// @route   GET /api/pickups
// @access  Private (Volunteer / NGO)
exports.getMyPickups = async (req, res) => {
  try {
    const query = req.user.role === 'open_volunteer' 
      ? { volunteerID: req.user.id } 
      : { ngoID: req.user.id };

    const pickups = await PickupRequest.find(query)
      .populate({
        path: 'donationID',
        populate: { path: 'providerID', select: 'name phone email address' }
      })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: pickups.length,
      data: pickups
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

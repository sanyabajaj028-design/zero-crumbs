const User = require('../models/User');
const FoodDonation = require('../models/FoodDonation');

// @desc    Get all registered users across the platform
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    // Exclude passwords
    const users = await User.find({}).select('-password').sort('-createdAt');
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get all active/completed food donations globally
// @route   GET /api/admin/donations
// @access  Private/Admin
exports.getAllDonations = async (req, res) => {
  try {
    const donations = await FoodDonation.find({}).populate('providerID', 'name email phone').sort('-createdAt');
    res.status(200).json({ success: true, count: donations.length, data: donations });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Force delete a fake or extremely expired listing
// @route   DELETE /api/admin/donations/:id
// @access  Private/Admin
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);
    
    if (!donation) {
      return res.status(404).json({ success: false, error: 'Donation listing not found.' });
    }
    
    // Triggers schema removal
    await donation.deleteOne();
    
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get macro system metrics instantly using mongoose counting algorithms
// @route   GET /api/admin/metrics
// @access  Private/Admin
exports.getSystemMetrics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalDonations = await FoodDonation.countDocuments({});
    const activeDonations = await FoodDonation.countDocuments({ status: 'available' });
    const completedDeliveries = await FoodDonation.countDocuments({ status: 'completed' });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalDonations,
        activeDonations,
        completedDeliveries
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Toggle user account activation status globally
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
exports.toggleUserStatus = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'Target framework node sequence not found.' });
    }
    
    // Mathematically invert their access boolean mapping
    targetUser.isActive = !targetUser.isActive;
    await targetUser.save();

    res.status(200).json({ success: true, isActive: targetUser.isActive });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

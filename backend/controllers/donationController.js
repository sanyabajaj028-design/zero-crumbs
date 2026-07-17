const FoodDonation = require('../models/FoodDonation');
const AuditLog = require('../models/AuditLog');

// @desc    Get all available donations in a specific city grid
// @route   GET /api/donations/city/:cityName
// @access  Private (Receiver Entities)
exports.getDonationsByCity = async (req, res) => {
  try {
    const { cityName } = req.params;
    
    // Case-insensitive exact match for city boundary box
    const donations = await FoodDonation.find({
      city: { $regex: new RegExp(`^${cityName}$`, 'i') },
      status: 'available'
    }).populate('providerID', 'name address location type'); 
    // Notice 'phone' is intentionally stripped at the query level to protect donor identity until Request Pickup

    res.status(200).json({ success: true, count: donations.length, data: donations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get specific donation isolating the Donor metrics
// @route   GET /api/donations/:id
// @access  Private
exports.getDonationDetails = async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.id)
       .populate('providerID', 'name address location phone');

    if (!donation) {
      return res.status(404).json({ success: false, error: 'Drop payload not found' });
    }

    res.status(200).json({ success: true, data: donation });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Database error reading drop metric.' });
  }
};

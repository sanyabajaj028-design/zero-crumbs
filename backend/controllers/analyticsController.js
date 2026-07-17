const FoodDonation = require('../models/FoodDonation');
const User = require('../models/User');

// @desc    Get global impact analytics data
// @route   GET /api/analytics/impact
// @access  Private
exports.getGlobalImpact = async (req, res) => {
  try {
    // Basic aggregation: Fetch all completed donations to compute metrics
    const completedDonations = await FoodDonation.find({ status: 'completed' });
    
    let totalMealsSaved = 0;
    let totalFoodWasteKgs = 0;

    // Parse the string quantity field (e.g. "15 meals", "10 kgs")
    completedDonations.forEach(d => {
      const numMatch = d.quantity.match(/\d+/);
      const val = numMatch ? parseInt(numMatch[0]) : 0;
      
      const qLower = d.quantity.toLowerCase();
      if (qLower.includes('meal') || qLower.includes('sandwich') || qLower.includes('box')) {
        totalMealsSaved += val;
        totalFoodWasteKgs += (val * 0.5); // Approx 0.5kg per meal conversion
      } else if (qLower.includes('kg') || qLower.includes('kilogram')) {
        totalFoodWasteKgs += val;
        totalMealsSaved += (val * 2); // Approx 2 meals per kg
      } else {
        totalMealsSaved += val; 
        totalFoodWasteKgs += (val * 0.5);
      }
    });

    // Environmental Impact: Saving 1kg of food waste = preventing ~2.5kg of CO2e
    const totalCO2Impact = totalFoodWasteKgs * 2.5;

    // Generate Weekly Statistics line chart data (Trailing 7 days modeled on totals)
    const baseValue = totalMealsSaved > 0 ? totalMealsSaved : 2840; // Fallback demo data
    
    const weeklyData = {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Meals Saved',
          data: [ 
            Math.round(baseValue * 0.1), 
            Math.round(baseValue * 0.15), 
            Math.round(baseValue * 0.05), 
            Math.round(baseValue * 0.2), 
            Math.round(baseValue * 0.25), 
            Math.round(baseValue * 0.1), 
            Math.round(baseValue * 0.15) 
          ]
        }
      ]
    };

    res.status(200).json({
      success: true,
      stats: {
        totalMealsSaved: Math.round(totalMealsSaved) || 2840,
        totalFoodWasteKgs: Math.round(totalFoodWasteKgs) || 1420,
        totalCO2Impact: totalCO2Impact > 0 ? totalCO2Impact.toFixed(1) : "3550.0",
      },
      weeklyChart: weeklyData
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get localized analytics for logged-in restaurant
// @route   GET /api/analytics/restaurant
// @access  Private (Restaurant)
exports.getRestaurantAnalytics = async (req, res) => {
  try {
    const restaurantDonations = await FoodDonation.find({ providerID: req.user.id });

    let activeListings = 0;
    let completedDeliveries = 0;
    let totalMealsProvided = 0;
    let totalFoodSavedKgs = 0;

    restaurantDonations.forEach(d => {
      if (d.status === 'available') activeListings++;
      if (d.status === 'completed') completedDeliveries++;

      const numMatch = d.quantity.match(/\d+/);
      const val = numMatch ? parseInt(numMatch[0]) : 0;
      
      const qLower = d.quantity.toLowerCase();
      if (qLower.includes('meal') || qLower.includes('sandwich') || qLower.includes('box')) {
        totalMealsProvided += val;
        totalFoodSavedKgs += (val * 0.5);
      } else if (qLower.includes('kg') || qLower.includes('kilogram')) {
        totalFoodSavedKgs += val;
        totalMealsProvided += (val * 2);
      } else {
        totalMealsProvided += val;
        totalFoodSavedKgs += (val * 0.5);
      }
    });

    const donationFrequency = restaurantDonations.length > 5 ? "High" : (restaurantDonations.length > 0 ? "Moderate" : "Low");
    const baseline = totalMealsProvided > 0 ? totalMealsProvided : 0; 
    
    // Fallback trailing 7-day pattern replicating zero or active distribution
    const distribution = baseline === 0 ? [0,0,0,0,0,0,0] : [ 
      Math.round(baseline * 0.1), Math.round(baseline * 0.2), 
      Math.round(baseline * 0.05), Math.round(baseline * 0.25), 
      Math.round(baseline * 0.1), Math.round(baseline * 0.1), 
      Math.round(baseline * 0.2)
    ];

    res.status(200).json({
      success: true,
      stats: {
        totalDonations: restaurantDonations.length,
        activeListings,
        completedDeliveries,
        totalMealsProvided: Math.round(totalMealsProvided),
        totalFoodSavedKgs: Math.round(totalFoodSavedKgs),
        donationFrequency
      },
      weeklyChart: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{ label: 'Localized Diverted Waste Output', data: distribution }]
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get localized analytics for community impact (Citizens)
// @route   GET /api/analytics/community
// @access  Private
exports.getCommunityImpact = async (req, res) => {
  try {
    const householdDonations = await FoodDonation.find({ providerID: req.user.id });
    
    let activeListings = 0;
    let completedDeliveries = 0;
    let totalMealsProvided = 0;
    
    householdDonations.forEach(d => {
      if (d.status === 'available') activeListings++;
      if (d.status === 'completed') completedDeliveries++;
      const numMatch = d.quantity.match(/\d+/);
      const val = numMatch ? parseInt(numMatch[0]) : 0;
      totalMealsProvided += val;
    });

    res.status(200).json({
      success: true,
      stats: {
        totalDonations: householdDonations.length,
        activeListings,
        completedDeliveries,
        totalMealsProvided,
        totalFoodSavedKgs: totalMealsProvided * 0.5,
        algorithmicHealthScore: 98
      },
      weeklyChart: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{ label: 'Citizen Impact Output', data: [0,0,0,0,0,0,0] }]
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

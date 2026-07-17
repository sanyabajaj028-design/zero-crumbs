const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(' ')[1];
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
    req.user = await User.findById(decoded.id);
    
    // Natively normalize legacy roles onto req.user so downstream controllers map payload associations correctly
    const roleNormalizer = {
      'restaurant': 'restaurant_donor',
      'household': 'household_donor',
      'ngo': 'ngo_receiver',
      'volunteer': 'open_volunteer',
      'public': 'public_user',
      'admin': 'admin'
    };
    if (req.user && roleNormalizer[req.user.role]) {
       req.user.role = roleNormalizer[req.user.role];
    }

    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    // map between legacy API rules and modern DB roles bidirectionally
    const legacyToModern = {
      'restaurant': 'restaurant_donor',
      'household': 'household_donor',
      'ngo': 'ngo_receiver',
      'volunteer': 'open_volunteer',
      'public': 'public_user',
      'admin': 'admin'
    };

    const modernToLegacy = {
      'restaurant_donor': 'restaurant',
      'household_donor': 'household',
      'ngo_receiver': 'ngo',
      'open_volunteer': 'volunteer',
      'public_user': 'public',
      'admin': 'admin'
    };
    
    const mappedModern = legacyToModern[req.user.role];
    const mappedLegacy = modernToLegacy[req.user.role];

    // Grant access if any of the user's role representations are in the allowed roles array
    if (!roles.includes(req.user.role) && 
        (!mappedModern || !roles.includes(mappedModern)) && 
        (!mappedLegacy || !roles.includes(mappedLegacy))) {
      return res.status(403).json({
        success: false,
        error: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

// Aliases for strict new RBAC compliance naming requirement
exports.verifyToken = exports.protect;
exports.verifyRole = exports.authorize;

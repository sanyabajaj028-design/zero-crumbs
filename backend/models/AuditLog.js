const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Who performed the action
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['CREATED_DONATION', 'RESERVED_FOOD', 'CANCELLED_DONATION', 'MARKED_PICKED_UP', 'MARKED_DELIVERED', 'ADMIN_OVERRIDE', 'SYSTEM_EXPIRY'],
  },
  donationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodDonation',
    required: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed, // Storing what changed (e.g prev state, new state)
  }
}, {
  timestamps: true // Gives us the exact 'timestamp' required
});

// Index for fast analytics and history tracking
auditLogSchema.index({ donationId: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);

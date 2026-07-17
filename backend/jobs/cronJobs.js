const cron = require('node-cron');
const FoodDonation = require('../models/FoodDonation');
const AuditLog = require('../models/AuditLog');

// @desc    Background Daemon executing every 10 minutes checking for deeply expired payloads
const initCronJobs = () => {
  cron.schedule('*/10 * * * *', async () => {
    try {
      console.log('CRON: Executing System-Wide Expiry Sweep...');
      const now = new Date();

      // Find all available food that has breached expiry Time
      const expiredDonations = await FoodDonation.find({
        status: 'available',
        expiryTime: { $lt: now }
      });

      if (expiredDonations.length === 0) {
        return;
      }

      // Update statuses mathematically
      const ids = expiredDonations.map(doc => doc._id);
      
      await FoodDonation.updateMany(
        { _id: { $in: ids } },
        { $set: { status: 'expired' } }
      );

      // Mutate Audit Ledger dynamically
      const auditEntries = expiredDonations.map(doc => ({
        // We lack a specific "userId" for the action since it's the SYSTEM, 
        // but schema strictly requires it. We will assign the original Provider ID to indicate it expired under their watch.
        userId: doc.providerID, 
        action: 'SYSTEM_EXPIRY',
        donationId: doc._id,
        metadata: { sweptAt: now.toISOString() }
      }));

      await AuditLog.insertMany(auditEntries);
      
      console.log(`CRON: Successfully swept and destroyed ${expiredDonations.length} expired resources.`);
    } catch (err) {
      console.error('CRON FATAL: Expiry Sweeper Sequence crashed.', err);
    }
  });
};

module.exports = initCronJobs;

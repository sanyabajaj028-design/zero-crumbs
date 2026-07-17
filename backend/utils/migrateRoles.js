const User = require('../models/User');

const migrateRoles = async () => {
  try {
    const roleMapping = {
      'restaurant': 'restaurant_donor',
      'household': 'household_donor',
      'ngo': 'ngo_receiver',
      'volunteer': 'open_volunteer'
    };

    let totalMigrated = 0;

    for (const [oldRole, newRole] of Object.entries(roleMapping)) {
      const result = await User.updateMany(
        { role: oldRole },
        { $set: { role: newRole } },
        // Bypass strict validation temporarily in case schema is changing out of sync during boot
        { runValidators: false, strict: false }
      );
      totalMigrated += result.modifiedCount;
    }

    if (totalMigrated > 0) {
      console.log(`\n[✅ PHASE 4 MIGRATION] Autonomous Engine successfully transformed ${totalMigrated} legacy user accounts into the new bifurcated role tree.\n`);
    }

  } catch (err) {
    console.error(`[❌ MIGRATION CRITICAL] Role engine crashed during startup:`, err);
  }
};

module.exports = migrateRoles;

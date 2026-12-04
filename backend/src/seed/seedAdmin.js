const User = require('../models/User');

/**
 * Ensures the built-in admin account (admin123 / admin@123) exists in MongoDB.
 */
async function seedAdmin() {
  const adminUsername = 'admin123';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin@123';

  let admin = await User.findOne({ username: adminUsername });
  if (!admin) {
    admin = new User({
      fullName: 'Paltan Command Admin',
      username: adminUsername,
      email: 'admin@paltanink.club',
      password: adminPassword,
      role: 'admin',
      isEmailVerified: true,
      bio: 'Platform Administrator managing stories, authors, and community integrity.',
      tagline: 'Chief Selector & Moderator',
      status: 'active'
    });
    await admin.save();
    console.log('Seeded default admin account: admin123');
    return;
  }

  // Ensure role and status stay intact if admin123 exists
  let changed = false;
  if (admin.role !== 'admin') {
    admin.role = 'admin';
    changed = true;
  }
  if (admin.status !== 'active') {
    admin.status = 'active';
    changed = true;
  }
  const passwordMatches = await admin.comparePassword(adminPassword);
  if (!passwordMatches) {
    admin.password = adminPassword;
    changed = true;
  }
  if (changed) {
    await admin.save();
  }
}

module.exports = seedAdmin;

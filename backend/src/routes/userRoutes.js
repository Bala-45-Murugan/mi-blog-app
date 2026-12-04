const express = require('express');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const { recordAudit } = require('../utils/activity');
const { sendOtpEmail } = require('../config/email');
const { createOtp, hashOtp } = require('../utils/otp');

const router = express.Router();

router.use(authenticate);

/**
 * PUT /api/users/profile
 * Update the logged-in user's profile details.
 */
router.put('/profile', async (req, res, next) => {
  try {
    const { fullName, username, email, bio, tagline } = req.body;
    const user = req.user;
    let emailChanged = false;

    if (username !== undefined) {
      const normalized = String(username).trim().toLowerCase();
      if (normalized !== user.username) {
        if (user.username === 'admin123') {
          return res.status(400).json({ message: 'Primary admin username cannot be changed.' });
        }
        const exists = await User.findOne({ username: normalized, _id: { $ne: user._id } });
        if (exists) {
          return res.status(409).json({ message: 'That username is already taken.' });
        }
        user.username = normalized;
      }
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const exists = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
        if (exists) {
          return res.status(409).json({ message: 'That email address is already in use.' });
        }
        user.email = normalizedEmail;
        user.isEmailVerified = false;
        emailChanged = true;
      }
    }

    if (fullName !== undefined) user.fullName = String(fullName).trim();
    if (bio !== undefined) user.bio = String(bio).trim();
    if (tagline !== undefined) user.tagline = String(tagline).trim();

    await user.save();
    if (emailChanged) {
      const otp = createOtp();
      user.emailVerificationOtpHash = await hashOtp(otp);
      user.emailVerificationOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
      user.emailVerificationOtpSentAt = new Date();
      user.emailVerificationAttempts = 0;
      await user.save();
      await sendOtpEmail({ to: user.email, otp, purpose: 'verify' });
    }
    await recordAudit(req, {
      action: 'account.profile_updated',
      targetType: 'user',
      targetId: user._id
    });

    return res.json({
      message: 'Profile updated successfully!',
      user: user.toSafeObject()
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/users/password
 * Update the logged-in user's password after verifying the current password.
 */
router.put('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Both current password and new password are required.'
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters long.'
      });
    }

    const isMatch = await req.user.comparePassword(String(currentPassword));
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    req.user.password = String(newPassword);
    await req.user.save();
    await recordAudit(req, {
      action: 'account.password_changed',
      targetType: 'user',
      targetId: req.user._id
    });

    return res.json({ message: 'Password changed successfully!' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

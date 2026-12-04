const express = require('express');
const User = require('../models/User');
const LoginHistory = require('../models/LoginHistory');
const { authenticate, signToken } = require('../middleware/auth');
const { sendOtpEmail } = require('../config/email');
const { createOtp, hashOtp, verifyOtp } = require('../utils/otp');
const { recordAudit, recordLogin } = require('../utils/activity');

const router = express.Router();
const OTP_LIFETIME_MS = 10 * 60 * 1000;
const OTP_RESEND_DELAY_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function normalizedEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function cooldownRemaining(sentAt) {
  return sentAt ? OTP_RESEND_DELAY_MS - (Date.now() - sentAt.getTime()) : 0;
}

async function otpFields(purpose, otp) {
  const prefix = purpose === 'verify' ? 'emailVerification' : 'passwordReset';
  return {
    [`${prefix}OtpHash`]: await hashOtp(otp),
    [`${prefix}OtpExpires`]: new Date(Date.now() + OTP_LIFETIME_MS),
    [`${prefix}OtpSentAt`]: new Date(),
    [`${prefix}Attempts`]: 0
  };
}

async function deliverOtp(user, purpose) {
  const otp = createOtp();
  await User.updateOne({ _id: user._id }, { $set: await otpFields(purpose, otp) });
  await sendOtpEmail({ to: user.email, otp, purpose });
}

async function useOtp(user, purpose, submittedOtp) {
  const prefix = purpose === 'verify' ? 'emailVerification' : 'passwordReset';
  const hashField = `${prefix}OtpHash`;
  const expiresField = `${prefix}OtpExpires`;
  const sentAtField = `${prefix}OtpSentAt`;
  const attemptsField = `${prefix}Attempts`;
  const attempt = await User.findOneAndUpdate(
    {
      _id: user._id,
      [hashField]: { $exists: true },
      [expiresField]: { $gt: new Date() },
      [attemptsField]: { $lt: OTP_MAX_ATTEMPTS }
    },
    { $inc: { [attemptsField]: 1 } },
    { new: true }
  ).select(`+${hashField} +${expiresField} +${attemptsField}`);

  if (!attempt) return false;

  user[attemptsField] = attempt[attemptsField];
  if (!(await verifyOtp(submittedOtp, attempt[hashField]))) {
    if (attempt[attemptsField] >= OTP_MAX_ATTEMPTS) {
      await User.updateOne(
        { _id: user._id, [hashField]: attempt[hashField] },
        { $unset: { [hashField]: 1, [expiresField]: 1 } }
      );
    }
    return false;
  }

  const consumed = await User.updateOne(
    { _id: user._id, [hashField]: attempt[hashField] },
    {
      $unset: { [hashField]: 1, [expiresField]: 1, [sentAtField]: 1 },
      $set: { [attemptsField]: 0 }
    }
  );
  if (consumed.modifiedCount !== 1) return false;

  user[hashField] = undefined;
  user[expiresField] = undefined;
  user[sentAtField] = undefined;
  user[attemptsField] = 0;
  return true;
}

/**
 * POST /api/auth/signup
 * Creates a standard, unverified user account and emails a short-lived OTP.
 */
router.post('/signup', async (req, res, next) => {
  try {
    const { fullName, username, email, password, bio, tagline } = req.body;

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({
        message: 'Full name, username, email, and password are required.'
      });
    }

    const normalizedUsername = String(username).trim().toLowerCase();
    const emailAddress = normalizedEmail(email);

    const existingUser = await User.findOne({
      $or: [{ username: normalizedUsername }, { email: emailAddress }]
    });

    if (existingUser) {
      const conflictField = existingUser.username === normalizedUsername ? 'Username' : 'Email';
      return res.status(409).json({
        message: `${conflictField} is already registered. Please choose another.`
      });
    }

    const otp = createOtp();
    const verificationData = await otpFields('verify', otp);
    const user = new User({
      fullName: String(fullName).trim(),
      username: normalizedUsername,
      email: emailAddress,
      password: String(password),
      role: 'user',
      isEmailVerified: false,
      ...verificationData,
      bio: bio ? String(bio).trim() : '',
      tagline: tagline ? String(tagline).trim() : 'Paltan Storyteller'
    });

    await user.save();
    await recordAudit(req, {
      actor: user,
      action: 'account.signup',
      targetType: 'user',
      targetId: user._id,
      details: 'User account registered; email verification pending.'
    });
    await sendOtpEmail({ to: user.email, otp, purpose: 'verify' });

    return res.status(201).json({
      message: 'Account created. Check your email for the verification code.',
      email: user.email
    });
  } catch (err) {
    next(err);
  }
});

router.post('/verify-email', async (req, res, next) => {
  try {
    const email = normalizedEmail(req.body.email);
    const otp = String(req.body.otp || '').trim();
    if (!email || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: 'A valid email and six-digit code are required.' });
    }

    const user = await User.findOne({ email }).select(
      '+emailVerificationOtpHash +emailVerificationOtpExpires +emailVerificationAttempts'
    );
    if (!user || user.isEmailVerified) {
      return res.status(400).json({ message: 'This verification code is invalid or expired.' });
    }

    if (!(await useOtp(user, 'verify', otp))) {
      return res.status(400).json({ message: 'This verification code is invalid or expired.' });
    }

    user.isEmailVerified = true;
    user.emailVerificationOtpSentAt = undefined;
    await user.save();
    await recordAudit(req, {
      actor: user,
      action: 'account.email_verified',
      targetType: 'user',
      targetId: user._id
    });
    return res.json({ message: 'Email verified. You can now sign in.' });
  } catch (err) {
    next(err);
  }
});

router.post('/resend-verification', async (req, res, next) => {
  try {
    const email = normalizedEmail(req.body.email);
    if (!email) return res.status(400).json({ message: 'Email address is required.' });
    const user = await User.findOne({ email }).select('+emailVerificationOtpSentAt');

    if (!user || user.isEmailVerified) {
      return res.json({ message: 'If that account needs verification, a code has been sent.' });
    }

    const wait = cooldownRemaining(user.emailVerificationOtpSentAt);
    if (wait > 0) {
      return res.status(429).json({
        message: `Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`
      });
    }

    await deliverOtp(user, 'verify');
    return res.json({ message: 'If that account needs verification, a code has been sent.' });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = normalizedEmail(req.body.email);
    if (!email) return res.status(400).json({ message: 'Email address is required.' });

    const user = await User.findOne({ email }).select('+passwordResetOtpSentAt');
    if (!user) {
      return res.json({ message: 'If an account exists for that email, a reset code has been sent.' });
    }

    const wait = cooldownRemaining(user.passwordResetOtpSentAt);
    if (wait > 0) {
      return res.status(429).json({
        message: `Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code.`
      });
    }

    await deliverOtp(user, 'reset');
    return res.json({ message: 'If an account exists for that email, a reset code has been sent.' });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const email = normalizedEmail(req.body.email);
    const otp = String(req.body.otp || '').trim();
    const password = String(req.body.password || '');
    if (!email || !/^\d{6}$/.test(otp) || password.length < 6) {
      return res.status(400).json({
        message: 'Enter your email, a valid six-digit code, and a password of at least 6 characters.'
      });
    }

    const user = await User.findOne({ email }).select(
      '+passwordResetOtpHash +passwordResetOtpExpires +passwordResetAttempts'
    );
    if (!user || !(await useOtp(user, 'reset', otp))) {
      return res.status(400).json({ message: 'This reset code is invalid or expired.' });
    }

    user.password = password;
    user.passwordResetOtpSentAt = undefined;
    await user.save();
    await recordAudit(req, {
      actor: user,
      action: 'account.password_reset',
      targetType: 'user',
      targetId: user._id
    });
    return res.json({ message: 'Password reset successfully. Please sign in.' });
  } catch (err) {
    next(err);
  }
});

async function loginHandler(req, res, next, isAdminLogin = false) {
  try {
    const rawIdentifier = isAdminLogin
      ? req.body.username
      : req.body.identifier || req.body.username || req.body.email;
    const identifier = String(rawIdentifier || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({
        message: isAdminLogin ? 'Admin username and password are required.' : 'Username/email and password are required.'
      });
    }

    const user = await User.findOne({
      $or: isAdminLogin
        ? [{ username: identifier }]
        : [{ username: identifier }, { email: identifier }]
    });

    const failLogin = async (status, message, reason, historyUser = user) => {
      await recordLogin(req, { user: historyUser, identifier, success: false, reason });
      return res.status(status).json({ message });
    };

    if (!user) {
      return failLogin(401, isAdminLogin ? 'Invalid administrator credentials.' : 'Invalid username/email or password.', 'invalid_credentials', null);
    }
    if (isAdminLogin && user.role !== 'admin') {
      return failLogin(401, 'Invalid administrator credentials.', 'invalid_credentials');
    }
    if (!isAdminLogin && user.role === 'admin') {
      return failLogin(403, 'Administrator accounts must sign in through the dedicated Admin Portal.', 'wrong_portal');
    }
    if (user.status === 'suspended') {
      return failLogin(403, isAdminLogin ? 'This administrator account is suspended.' : 'Your account is currently suspended. Contact an administrator.', 'suspended');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return failLogin(401, isAdminLogin ? 'Invalid administrator credentials.' : 'Invalid username/email or password.', 'invalid_credentials');
    }

    if (user.isEmailVerified === false) {
      return failLogin(403, 'Please verify your email before signing in.', 'email_unverified');
    }

    await recordLogin(req, { user, identifier, success: true });
    await recordAudit(req, {
      actor: user,
      action: 'auth.login',
      targetType: 'user',
      targetId: user._id,
      details: isAdminLogin ? 'Administrator signed in.' : 'User signed in.'
    });

    const token = signToken(user);
    return res.json({
      message: isAdminLogin ? 'Admin Command Center access granted.' : 'Welcome back to Paltan Ink!',
      token,
      user: user.toSafeObject()
    });
  } catch (err) {
    next(err);
  }
}

router.post('/login', (req, res, next) => loginHandler(req, res, next));
router.post('/admin/login', (req, res, next) => loginHandler(req, res, next, true));

router.get('/me', authenticate, async (req, res) => {
  return res.json({ user: req.user.toSafeObject() });
});

router.get('/login-history', authenticate, async (req, res, next) => {
  try {
    const entries = await LoginHistory.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('success reason ipAddress userAgent createdAt')
      .lean();
    return res.json({ entries });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', authenticate, async (req, res, next) => {
  try {
    await recordAudit(req, {
      action: 'auth.logout',
      targetType: 'user',
      targetId: req.user._id
    });
    return res.json({ message: 'Signed out cleanly.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

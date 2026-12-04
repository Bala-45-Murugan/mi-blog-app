const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const { authenticate, authorizeRole } = require('../middleware/auth');
const AuditLog = require('../models/AuditLog');
const LoginHistory = require('../models/LoginHistory');
const { recordAudit } = require('../utils/activity');
const { sendOtpEmail } = require('../config/email');
const { createOtp, hashOtp } = require('../utils/otp');

const router = express.Router();

router.use(authenticate, authorizeRole('admin'));

router.get('/audit-logs', async (req, res, next) => {
  try {
    const entries = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('actor', 'fullName username role')
      .lean();
    return res.json({ entries });
  } catch (err) {
    next(err);
  }
});

router.get('/login-history', async (req, res, next) => {
  try {
    const entries = await LoginHistory.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('user', 'fullName username role')
      .select('user success reason ipAddress userAgent createdAt')
      .lean();
    return res.json({ entries });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/overview
 * Unified endpoint returning all stats, users (with blog counts), and all blogs.
 */
router.get('/overview', async (req, res, next) => {
  try {
    const [users, blogs] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).lean(),
      Blog.find()
        .populate('author', 'fullName username email role status')
        .sort({ createdAt: -1 })
        .lean()
    ]);

    const blogCountByUser = blogs.reduce((acc, blog) => {
      const authorId = blog.author?._id?.toString() || blog.author?.toString();
      if (authorId) {
        acc[authorId] = (acc[authorId] || 0) + 1;
      }
      return acc;
    }, {});

    const enrichedUsers = users.map((u) => ({
      ...u,
      id: u._id,
      blogCount: blogCountByUser[u._id.toString()] || 0
    }));

    const stats = {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === 'active').length,
      suspendedUsers: users.filter((u) => u.status === 'suspended').length,
      totalBlogs: blogs.length,
      publishedBlogs: blogs.filter((b) => b.status === 'published').length,
      draftBlogs: blogs.filter((b) => b.status === 'draft').length,
      totalViews: blogs.reduce((sum, b) => sum + (b.views || 0), 0)
    };

    return res.json({
      stats,
      users: enrichedUsers,
      blogs
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/admin/users/:id
 * Admin edits user details, role, or active/suspended status.
 */
router.put('/users/:id', async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const { fullName, username, email, bio, tagline, status, role } = req.body;

    if (target.username === 'admin123') {
      if (status === 'suspended' || role === 'user') {
        return res.status(400).json({
          message: 'Primary admin account cannot be suspended or demoted.'
        });
      }
    }

    const previousEmail = target.email;
    if (username !== undefined) {
      const normalized = String(username).trim().toLowerCase();
      if (normalized !== target.username) {
        if (target.username === 'admin123') {
          return res.status(400).json({ message: 'Primary admin username is locked.' });
        }
        const exists = await User.findOne({ username: normalized, _id: { $ne: target._id } });
        if (exists) {
          return res.status(409).json({ message: 'Username already taken.' });
        }
        target.username = normalized;
      }
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (normalizedEmail !== target.email) {
        const exists = await User.findOne({ email: normalizedEmail, _id: { $ne: target._id } });
        if (exists) {
          return res.status(409).json({ message: 'Email already in use.' });
        }
        target.email = normalizedEmail;
      }
    }

    if (fullName !== undefined) target.fullName = String(fullName).trim();
    if (bio !== undefined) target.bio = String(bio).trim();
    if (tagline !== undefined) target.tagline = String(tagline).trim();
    if (status !== undefined && ['active', 'suspended'].includes(status)) {
      target.status = status;
    }
    if (role !== undefined && ['user', 'admin'].includes(role)) {
      target.role = role;
    }

    await target.save();
    if (target.email !== previousEmail) {
      const otp = createOtp();
      target.isEmailVerified = false;
      target.emailVerificationOtpHash = await hashOtp(otp);
      target.emailVerificationOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
      target.emailVerificationOtpSentAt = new Date();
      target.emailVerificationAttempts = 0;
      await target.save();
      await sendOtpEmail({ to: target.email, otp, purpose: 'verify' });
    }
    await recordAudit(req, {
      action: 'admin.user_updated',
      targetType: 'user',
      targetId: target._id,
      details: `Updated account @${target.username}.`
    });
    const blogCount = await Blog.countDocuments({ author: target._id });

    return res.json({
      message: `Updated user @${target.username}`,
      user: { ...target.toSafeObject(), blogCount }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/admin/users/:id
 * Admin deletes a user and their associated blogs.
 */
router.delete('/users/:id', async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (target.username === 'admin123' || target._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'Cannot delete the active or primary administrator account.'
      });
    }

    const deletedBlogsResult = await Blog.deleteMany({ author: target._id });
    await target.deleteOne();
    await recordAudit(req, {
      action: 'admin.user_deleted',
      targetType: 'user',
      targetId: target._id,
      details: `Deleted @${target.username} and ${deletedBlogsResult.deletedCount} blog(s).`
    });

    return res.json({
      message: `Deleted user @${target.username} and ${deletedBlogsResult.deletedCount} associated blog(s).`,
      deletedUserId: req.params.id
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/admin/blogs/:id
 * Admin updates any user's blog.
 */
router.put('/blogs/:id', async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    const { title, description, content, writtenBy, category, status } = req.body;
    if (title !== undefined) blog.title = String(title).trim();
    if (description !== undefined) blog.description = String(description).trim();
    if (content !== undefined) blog.content = String(content).trim();
    if (writtenBy !== undefined && String(writtenBy).trim()) {
      blog.writtenBy = String(writtenBy).trim();
    }
    if (category !== undefined) blog.category = category;
    if (status !== undefined && ['published', 'draft'].includes(status)) {
      blog.status = status;
    }

    await blog.save();
    await blog.populate('author', 'fullName username email role status');
    await recordAudit(req, {
      action: 'admin.blog_updated',
      targetType: 'blog',
      targetId: blog._id
    });

    return res.json({
      message: 'Blog updated by administrator.',
      blog
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/admin/blogs/:id
 * Admin deletes any user's blog.
 */
router.delete('/blogs/:id', async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    await blog.deleteOne();
    await recordAudit(req, {
      action: 'admin.blog_deleted',
      targetType: 'blog',
      targetId: blog._id,
      details: blog.title
    });
    return res.json({
      message: 'Blog deleted by administrator.',
      deletedBlogId: req.params.id
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

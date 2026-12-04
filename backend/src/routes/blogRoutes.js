const express = require('express');
const Blog = require('../models/Blog');
const { authenticate } = require('../middleware/auth');
const { recordAudit } = require('../utils/activity');

const router = express.Router();

router.use(authenticate);

/**
 * GET /api/blogs/mine
 * Returns only the logged-in user's blogs (published + drafts).
 */
router.get('/mine', async (req, res, next) => {
  try {
    const { search = '', category = 'All', status = 'All' } = req.query;
    const filter = { author: req.user._id };

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { content: regex },
        { writtenBy: regex }
      ];
    }

    const blogs = await Blog.find(filter)
      .populate('author', 'fullName username tagline role')
      .sort({ createdAt: -1 });

    return res.json({ blogs });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/blogs/others
 * Returns published blogs across all users for read-only discovery.
 * Supports optional ?excludeMine=true to filter out the current user's posts.
 */
router.get('/others', async (req, res, next) => {
  try {
    const { search = '', category = 'All', excludeMine = 'false' } = req.query;
    const filter = { status: 'published' };

    if (excludeMine === 'true') {
      filter.author = { $ne: req.user._id };
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { content: regex },
        { writtenBy: regex }
      ];
    }

    const blogs = await Blog.find(filter)
      .populate('author', 'fullName username tagline role')
      .sort({ publishedAt: -1, createdAt: -1 });

    return res.json({ blogs });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/blogs/:id
 * Fetch a single blog post. Increments views when `?trackView=true`.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id).populate(
      'author',
      'fullName username tagline bio role'
    );

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    const isOwner = blog.author && blog.author._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (blog.status === 'draft' && !isOwner && !isAdmin) {
      return res.status(403).json({ message: 'This draft is private to its author.' });
    }

    if (req.query.trackView === 'true' && !isOwner) {
      blog.views += 1;
      await blog.save();
    }

    return res.json({ blog });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/blogs
 * Create a new blog post with auto-generated Date & Time.
 */
router.post('/', async (req, res, next) => {
  try {
    const { title, description, content, writtenBy, category, status } = req.body;

    if (!title || !description || !content) {
      return res.status(400).json({
        message: 'Title, description, and content are required.'
      });
    }

    const now = new Date();
    const blog = new Blog({
      title: String(title).trim(),
      description: String(description).trim(),
      content: String(content).trim(),
      writtenBy: writtenBy && String(writtenBy).trim()
        ? String(writtenBy).trim()
        : req.user.fullName,
      category: category || 'Editorial',
      status: status === 'draft' ? 'draft' : 'published',
      author: req.user._id,
      publishedAt: now
    });

    await blog.save();
    await blog.populate('author', 'fullName username tagline role');
    await recordAudit(req, {
      action: 'blog.created',
      targetType: 'blog',
      targetId: blog._id,
      details: blog.status
    });

    return res.status(201).json({
      message:
        blog.status === 'draft'
          ? 'Draft saved safely to your locker!'
          : 'Blog published to the stadium!',
      blog
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/blogs/:id
 * Update a blog post. Strictly restricted to the owner or an admin.
 */
router.put('/:id', async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    const isOwner = blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'You can only edit your own blogs.'
      });
    }

    const { title, description, content, writtenBy, category, status } = req.body;
    if (title !== undefined) blog.title = String(title).trim();
    if (description !== undefined) blog.description = String(description).trim();
    if (content !== undefined) blog.content = String(content).trim();
    if (writtenBy !== undefined && String(writtenBy).trim()) {
      blog.writtenBy = String(writtenBy).trim();
    }
    if (category !== undefined) blog.category = category;
    if (status !== undefined) {
      if (blog.status === 'draft' && status === 'published') {
        blog.publishedAt = new Date();
      }
      blog.status = status;
    }

    await blog.save();
    await blog.populate('author', 'fullName username tagline role');
    await recordAudit(req, {
      action: isAdmin ? 'admin.blog_updated' : 'blog.updated',
      targetType: 'blog',
      targetId: blog._id
    });

    return res.json({
      message: 'Blog updated with championship precision!',
      blog
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/blogs/:id
 * Delete a blog post. Strictly restricted to the owner or an admin.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    const isOwner = blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'You can only delete your own blogs.'
      });
    }

    await blog.deleteOne();
    await recordAudit(req, {
      action: isAdmin ? 'admin.blog_deleted' : 'blog.deleted',
      targetType: 'blog',
      targetId: blog._id,
      details: blog.title
    });
    return res.json({ message: 'Blog deleted permanently.', deletedId: req.params.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

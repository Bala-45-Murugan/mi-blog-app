const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [400, 'Description cannot exceed 400 characters']
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
      minlength: [20, 'Content must be at least 20 characters']
    },
    writtenBy: {
      type: String,
      required: [true, 'Written By name is required'],
      trim: true,
      maxlength: [80, 'Author display name cannot exceed 80 characters']
    },
    category: {
      type: String,
      enum: ['Editorial', 'Matchday', 'Tech & Craft', 'Lifestyle', 'Opinion', 'Story'],
      default: 'Editorial'
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published'
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    publishedAt: {
      type: Date,
      default: Date.now
    },
    readTimeMinutes: {
      type: Number,
      default: 1
    },
    views: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

blogSchema.pre('save', function computeReadTime() {
  if (this.isModified('content') && this.content) {
    const words = this.content.trim().split(/\s+/).filter(Boolean).length;
    this.readTimeMinutes = Math.max(1, Math.ceil(words / 200));
  }
});

module.exports = mongoose.model('Blog', blogSchema);

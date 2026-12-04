const mongoose = require('mongoose');

const loginHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    identifier: { type: String, maxlength: 254 },
    success: { type: Boolean, required: true, index: true },
    reason: { type: String, maxlength: 80 },
    ipAddress: { type: String, maxlength: 80 },
    userAgent: { type: String, maxlength: 500 }
  },
  { timestamps: true }
);

loginHistorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('LoginHistory', loginHistorySchema);

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorRole: { type: String, enum: ['user', 'admin', 'system'], default: 'system' },
    action: { type: String, required: true, maxlength: 100, index: true },
    targetType: { type: String, maxlength: 50 },
    targetId: { type: String, maxlength: 100 },
    details: { type: String, maxlength: 500 },
    ipAddress: { type: String, maxlength: 80 }
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);

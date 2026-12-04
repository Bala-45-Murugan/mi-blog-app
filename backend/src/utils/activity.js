const AuditLog = require('../models/AuditLog');
const LoginHistory = require('../models/LoginHistory');

function requestIp(req) {
  return String(req.ip || req.socket?.remoteAddress || '').slice(0, 80);
}

async function recordLogin(req, { user = null, identifier = '', success, reason = '' }) {
  await LoginHistory.create({
    user: user?._id || null,
    identifier: String(identifier).slice(0, 254),
    success,
    reason: reason.slice(0, 80),
    ipAddress: requestIp(req),
    userAgent: String(req.get('user-agent') || '').slice(0, 500)
  });
}

async function recordAudit(req, { actor = req.user, action, targetType = '', targetId = '', details = '' }) {
  await AuditLog.create({
    actor: actor?._id || null,
    actorRole: actor?.role || 'system',
    action,
    targetType,
    targetId: targetId ? String(targetId) : '',
    details: String(details).slice(0, 500),
    ipAddress: requestIp(req)
  });
}

module.exports = { recordLogin, recordAudit };

const AuditLog = require('../models/AuditLog');

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'token',
  'csrftoken',
  'cookie',
  'cookies',
  'authorization',
  'secret',
]);

function sanitizeChanges(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k.toLowerCase())) continue;
    clean[k] = v;
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

async function logAudit(req, { action, targetType = null, targetId = null, result, changes = null, actor = null }) {
  try {
    const resolvedActor = actor || req?.user || null;
    await AuditLog.create({
      actorId: resolvedActor?.id ? String(resolvedActor.id) : null,
      actorRole: resolvedActor?.role || 'anonymous',
      action,
      targetType,
      targetId: targetId ? String(targetId) : null,
      result,
      changes: sanitizeChanges(changes),
      ip: req?.ip || req?.socket?.remoteAddress || null,
      requestId: req?.requestId || null,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('Audit log write failed:', err.message);
    }
  }
}

module.exports = { logAudit };

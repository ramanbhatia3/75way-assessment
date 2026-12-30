const mongoose = require('mongoose');

const ttlDays = Math.max(1, Number(process.env.AUDIT_TTL_DAYS) || 90);
const ttlSeconds = ttlDays * 24 * 60 * 60;

const auditLogSchema = new mongoose.Schema(
  {
    createdAt: {
      type: Date,
      default: Date.now,
    },
    actorId: {
      type: String,
      default: null,
    },
    actorRole: {
      type: String,
      default: 'anonymous',
    },
    action: {
      type: String,
      required: true,
    },
    targetType: {
      type: String,
      default: null,
    },
    targetId: {
      type: String,
      default: null,
    },
    result: {
      type: String,
      enum: ['success', 'failure', 'denied'],
      required: true,
    },
    changes: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    ip: {
      type: String,
      default: null,
    },
    requestId: {
      type: String,
      default: null,
    },
  },
  { versionKey: false }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actorId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: ttlSeconds });

module.exports = mongoose.model('AuditLog', auditLogSchema);

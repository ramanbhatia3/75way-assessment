const AuditLog = require('../models/AuditLog');
const { isValidDateString } = require('../utils/validation');

async function getAuditLogs(req, res) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const { date, action, actorId } = req.query;

    const filter = {};
    if (date && isValidDateString(date)) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(`${date}T23:59:59.999Z`);
      filter.createdAt = { $gte: start, $lte: end };
    }
    if (action && typeof action === 'string' && action.trim()) {
      filter.action = action.trim();
    }
    if (actorId && typeof actorId === 'string' && actorId.trim()) {
      filter.actorId = actorId.trim();
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    res.json({
      logs,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch audit logs.' });
  }
}

module.exports = { getAuditLogs };

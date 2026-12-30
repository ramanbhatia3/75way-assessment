const jwt = require('jsonwebtoken');
const { logAudit } = require('../services/auditService');

function authenticate(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    logAudit(req, { action: 'auth.denied', result: 'denied', changes: { reason: 'missing_token' } });
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    next();
  } catch (err) {
    logAudit(req, { action: 'auth.denied', result: 'denied', changes: { reason: 'invalid_token' } });
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      logAudit(req, {
        action: 'auth.denied',
        result: 'denied',
        changes: { requiredRoles: roles, actualRole: req.user?.role || 'anonymous' },
      });
      return res.status(403).json({ error: 'Forbidden: insufficient permissions.' });
    }
    next();
  };
}

module.exports = { authenticate, requireRole };

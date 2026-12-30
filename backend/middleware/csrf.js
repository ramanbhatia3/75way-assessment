const crypto = require('crypto');
const { logAudit } = require('../services/auditService');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function issueCsrfCookie(res) {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie('csrfToken', token, {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  return token;
}

function verifyCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    logAudit(req, { action: 'csrf.denied', result: 'denied' });
    return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
  }

  next();
}

module.exports = { issueCsrfCookie, verifyCsrf };

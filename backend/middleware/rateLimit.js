const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const limits = require('../config/rateLimits');
const { logAudit } = require('../services/auditService');

function createLimiter(cfg, name, extraOptions = {}) {
  return rateLimit({
    windowMs: cfg.windowMs,
    limit: cfg.limit,
    skipSuccessfulRequests: Boolean(cfg.skipSuccessfulRequests),
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logAudit(req, {
        action: 'rate_limit.hit',
        targetType: 'route',
        targetId: req.originalUrl || req.path,
        result: 'denied',
        changes: { limiter: name },
      });
      const retryAfterSec = Math.ceil(cfg.windowMs / 1000);
      if (!res.getHeader('Retry-After')) {
        res.setHeader('Retry-After', String(retryAfterSec));
      }
      res.status(429).json({
        error: `${cfg.message} Try again in ${retryAfterSec}s.`,
      });
    },
    ...extraOptions,
  });
}

const loginLimiter = createLimiter(limits.login, 'login');
const signupLimiter = createLimiter(limits.signup, 'signup');
const bookingLimiter = createLimiter(limits.createBooking, 'createBooking', {
  keyGenerator: (req) => req.user?.id || ipKeyGenerator(req.ip),
});
const apiLimiter = createLimiter(limits.generalApi, 'generalApi');

module.exports = {
  loginLimiter,
  signupLimiter,
  bookingLimiter,
  apiLimiter,
};

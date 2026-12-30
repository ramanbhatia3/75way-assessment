module.exports = {
  login: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5,
    skipSuccessfulRequests: true,
    message: 'Too many failed login attempts. Please try again later.',
  },
  signup: {
    windowMs: 60 * 60 * 1000, // 1 hour
    limit: 5,
    message: 'Too many signup attempts. Please try again later.',
  },
  createBooking: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10,
    message: 'Too many booking requests. Please try again later.',
  },
  generalApi: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 300,
    message: 'Too many requests. Please slow down.',
  },
};

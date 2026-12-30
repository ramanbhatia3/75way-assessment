const { ZodError } = require('zod');

class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function errorHandler(err, req, res, next) {
  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  if (err instanceof ZodError) {
    const message = err.issues.map((i) => i.message).join('; ');
    return res.status(400).json({ error: message || 'Validation error.' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: 'Resource conflict: duplicate entry.' });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error.' : err.message;
  res.status(statusCode).json({ error: message });
}

module.exports = { AppError, errorHandler };

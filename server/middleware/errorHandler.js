// server/middleware/errorHandler.js
// Centralized error handler. Must be the last middleware registered.

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Log internally but never expose internal details to client
  console.error('[Error]', err.message, err.stack ? err.stack.split('\n')[1] : '');

  const status = err.status || 500;
  const message =
    process.env.NODE_ENV === 'production' && status === 500
      ? 'An unexpected error occurred. Please try again.'
      : err.message || 'Server error.';

  res.status(status).json({ error: message });
}

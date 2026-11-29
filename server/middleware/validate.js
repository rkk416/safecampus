// server/middleware/validate.js
// Reusable input validation helpers for Express routes.

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function validateUuidParam(paramName = 'id') {
  return (req, res, next) => {
    const val = req.params[paramName];
    if (!isValidUuid(val)) {
      return res.status(400).json({ error: `Invalid ${paramName} format.` });
    }
    next();
  };
}

export function requireFields(fields) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }

    const missing = fields.filter((field) => {
      const value = req.body[field];
      return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
    });

    if (missing.length > 0) {
      return res.status(400).json({
        error: `Missing required fields: ${missing.join(', ')}`,
      });
    }

    next();
  };
}

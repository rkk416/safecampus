// server/middleware/authorize.js
// Role-based access control middleware.
// Usage: authorize('security') or authorize(['student', 'security'])

export function authorize(...allowedRoles) {
  const roles = allowedRoles.flat();

  return (req, res, next) => {
    if (!req.profile) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }

    if (!roles.includes(req.profile.role)) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action.',
      });
    }

    next();
  };
}

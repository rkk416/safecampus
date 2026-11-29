// server/routes/auth.routes.js
// Authentication-related endpoints.
// Supabase Auth handles password login/registration on the frontend directly.
// These endpoints support profile retrieval and logout.

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

// GET /api/auth/me
// Returns the authenticated user's profile (role, name, email).
router.get('/me', authenticate, (req, res) => {
  res.json({
    user: {
      id: req.profile.id,
      full_name: req.profile.full_name,
      email: req.profile.email,
      role: req.profile.role,
    },
  });
});

export default router;

// server/routes/profile.routes.js
// Profile management endpoints — strictly scoped via req.supabase (RLS enforced).

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

// GET /api/profile
// Returns only permitted profile fields for the authenticated user.
router.get('/', authenticate, (req, res) => {
  res.json({
    profile: {
      id: req.profile.id,
      full_name: req.profile.full_name,
      email: req.profile.email,
      role: req.profile.role,
    },
  });
});

// PATCH /api/profile
// Updates full_name only. Role, email, and id updates are blocked.
router.patch('/', authenticate, async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Invalid request body.' });
    }

    const { full_name } = req.body;

    if (typeof full_name !== 'string') {
      return res.status(400).json({ error: 'Full name must be a text string.' });
    }

    const trimmed = full_name.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      return res.status(400).json({
        error: 'Full name must be between 2 and 100 characters.',
      });
    }

    const { data, error } = await req.supabase
      .from('profiles')
      .update({ full_name: trimmed })
      .eq('id', req.profile.id)
      .select('id, full_name, email, role')
      .single();

    if (error) throw error;

    res.json({ profile: data });
  } catch (err) {
    next(err);
  }
});

export default router;

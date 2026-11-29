// server/routes/campus.routes.js
// Campus Atlas data endpoints — explicit field selection, RLS enforced via req.supabase.

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

// GET /api/campus/facilities
router.get('/facilities', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('campus_facilities')
      .select('id, code, name, zone, category, description, facilities, coord_x, coord_y, is_demo')
      .order('name');

    if (error) throw error;

    res.json({ facilities: data || [] });
  } catch (err) {
    next(err);
  }
});

// GET /api/campus/zones
router.get('/zones', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('campus_zones')
      .select('id, name, description, is_demo')
      .order('name');

    if (error) throw error;

    res.json({ zones: data || [] });
  } catch (err) {
    next(err);
  }
});

export default router;

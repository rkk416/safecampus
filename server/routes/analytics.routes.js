// server/routes/analytics.routes.js
// Aggregated analytics endpoint for Signal Atlas & Security Dashboard.
// Uses PostgreSQL aggregation via get_analytics_summary() RPC:
// - Never loads the entire incidents table into Node.js.
// - Never returns reporter IDs, names, or incident descriptions.
// - Suppresses location groups with fewer than 3 reports for non-security users.

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

// GET /api/analytics/summary
router.get('/summary', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase.rpc('get_analytics_summary');
    if (error) throw error;

    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;

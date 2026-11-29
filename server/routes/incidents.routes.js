// server/routes/incidents.routes.js
// Incident CRUD, triage, assignment, and audit endpoints.
//
// SECURITY & PRIVACY GUARANTEES:
// - All queries use req.supabase (user-scoped client enforcing PostgreSQL RLS).
// - Strict input validation (types, lengths, allowlists, UUIDs).
// - Anonymous reports NEVER expose reporter_id, reporterName, or reporterEmail
//   to students, security staff, or analytics.
// - Audit logs (status history & assignments) are written atomically in PostgreSQL.

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { requireFields, validateUuidParam, isValidUuid } from '../middleware/validate.js';

const router = Router();

export const ALLOWED_CATEGORIES = [
  'Harassment',
  'Theft',
  'Bullying',
  'Physical Violence',
  'Suspicious Activity',
  'Infrastructure Issues',
  'Other',
];

export const ALLOWED_STATUSES = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
];

// Privacy-safe projection for security staff list/detail responses.
// Never exposes reporter_id, reporterName, or reporterInfo when incident.anonymous is true.
export function projectSecurityIncident(inc, profileMap = {}) {
  const reporterProfile = !inc.anonymous && inc.reporter_id ? profileMap[inc.reporter_id] : null;
  const reporterName = inc.anonymous
    ? null
    : (reporterProfile?.full_name || reporterProfile?.email || null);
  const assignedProfile = inc.assigned_to ? profileMap[inc.assigned_to] : null;
  const assignedToName = assignedProfile
    ? (assignedProfile.full_name || assignedProfile.email)
    : null;

  return {
    id: inc.id,
    reference: inc.reference,
    category: inc.category,
    location: inc.location,
    description: inc.description,
    status: inc.status,
    anonymous: inc.anonymous,
    created_at: inc.created_at,
    updated_at: inc.updated_at,
    assigned_to: inc.assigned_to,
    assignedToName,
    reporterName,
  };
}

// -----------------------------------------------------------------------
// STUDENT ENDPOINTS
// -----------------------------------------------------------------------

// POST /api/incidents — Submit a new incident report atomically with audit log
router.post(
  '/',
  authenticate,
  authorize('student'),
  requireFields(['category', 'location', 'description']),
  async (req, res, next) => {
    try {
      const { category, location, description, anonymous } = req.body;

      if (typeof category !== 'string' || !ALLOWED_CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'Invalid incident category.' });
      }

      if (typeof location !== 'string' || location.trim().length < 2 || location.trim().length > 200) {
        return res.status(400).json({ error: 'Location must be between 2 and 200 characters.' });
      }

      if (typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 1500) {
        return res.status(400).json({ error: 'Description must be between 10 and 1500 characters.' });
      }

      if (anonymous !== undefined && typeof anonymous !== 'boolean') {
        return res.status(400).json({ error: 'Anonymous flag must be a boolean (true or false).' });
      }

      const { data, error } = await req.supabase.rpc('create_incident_with_audit', {
        p_category: category,
        p_location: location.trim(),
        p_description: description.trim(),
        p_anonymous: anonymous === true,
      });

      if (error) throw error;

      const created = Array.isArray(data) ? data[0] : data;
      res.status(201).json({ incident: created });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/incidents/mine — Authenticated student's own reports (privacy-safe)
router.get('/mine', authenticate, authorize('student'), async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('incidents')
      .select('id, reference, category, location, status, anonymous, created_at, assigned_to')
      .eq('reporter_id', req.profile.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const incidents = data || [];
    const assignedIds = incidents.filter((i) => i.assigned_to).map((i) => i.id);

    // Resolve assigned officer display names from assignment audit snapshot (RLS-permitted)
    const assignmentNameMap = {};
    if (assignedIds.length > 0) {
      const { data: assignments } = await req.supabase
        .from('incident_assignments')
        .select('incident_id, officer_name, created_at')
        .in('incident_id', assignedIds)
        .order('created_at', { ascending: false });

      (assignments || []).forEach((a) => {
        if (!assignmentNameMap[a.incident_id]) {
          assignmentNameMap[a.incident_id] = a.officer_name === 'Unassigned' ? null : a.officer_name;
        }
      });
    }

    const projected = incidents.map((incident) => ({
      id: incident.id,
      reference: incident.reference,
      category: incident.category,
      location: incident.location,
      status: incident.status,
      anonymous: incident.anonymous,
      created_at: incident.created_at,
      assignedToName: incident.assigned_to ? (assignmentNameMap[incident.id] || 'Assigned Officer') : null,
    }));

    res.json({ incidents: projected });
  } catch (err) {
    next(err);
  }
});

// GET /api/incidents/mine/:id — Student fetches one of their own reports + status history
router.get(
  '/mine/:id',
  authenticate,
  authorize('student'),
  validateUuidParam('id'),
  async (req, res, next) => {
    try {
      const { data: incident, error } = await req.supabase
        .from('incidents')
        .select('id, reference, category, location, description, status, anonymous, created_at, assigned_to')
        .eq('id', req.params.id)
        .eq('reporter_id', req.profile.id)
        .single();

      if (error || !incident) {
        return res.status(404).json({ error: 'Report not found.' });
      }

      // Status history without internal security notes
      const { data: history } = await req.supabase
        .from('incident_updates')
        .select('previous_status, new_status, created_at')
        .eq('incident_id', incident.id)
        .order('created_at', { ascending: true });

      let assignedToName = null;
      if (incident.assigned_to) {
        const { data: latestAssign } = await req.supabase
          .from('incident_assignments')
          .select('officer_name')
          .eq('incident_id', incident.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        assignedToName =
          latestAssign?.officer_name && latestAssign.officer_name !== 'Unassigned'
            ? latestAssign.officer_name
            : 'Assigned Officer';
      }

      res.json({
        incident: {
          id: incident.id,
          reference: incident.reference,
          category: incident.category,
          location: incident.location,
          description: incident.description,
          status: incident.status,
          anonymous: incident.anonymous,
          created_at: incident.created_at,
          assignedToName,
        },
        statusHistory: history || [],
      });
    } catch (err) {
      next(err);
    }
  }
);

// -----------------------------------------------------------------------
// SECURITY STAFF ENDPOINTS
// -----------------------------------------------------------------------

// GET /api/incidents/officers — List verified security staff profiles for assignment dropdown
router.get('/officers', authenticate, authorize('security'), async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('role', 'security')
      .order('full_name');

    if (error) throw error;

    res.json({
      officers: (data || []).map((o) => ({
        id: o.id,
        full_name: o.full_name || o.email,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/incidents — Security staff: list & filter all incidents (anonymous identity stripped)
router.get('/', authenticate, authorize('security'), async (req, res, next) => {
  try {
    const { search, status, category } = req.query;

    if (status && status !== 'All' && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status filter.' });
    }
    if (category && category !== 'All' && !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid category filter.' });
    }

    let query = req.supabase
      .from('incidents')
      .select('id, reference, category, location, description, status, anonymous, created_at, updated_at, reporter_id, assigned_to')
      .order('created_at', { ascending: false });

    if (status && status !== 'All') {
      query = query.eq('status', status);
    }
    if (category && category !== 'All') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;

    const incidents = data || [];

    // Collect only non-anonymous reporter IDs and assigned officer IDs
    const profileIds = new Set();
    incidents.forEach((inc) => {
      if (!inc.anonymous && inc.reporter_id) profileIds.add(inc.reporter_id);
      if (inc.assigned_to) profileIds.add(inc.assigned_to);
    });

    const profileMap = {};
    if (profileIds.size > 0) {
      const { data: profiles } = await req.supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', [...profileIds]);

      (profiles || []).forEach((p) => {
        profileMap[p.id] = p;
      });
    }

    const searchLower = typeof search === 'string' ? search.trim().toLowerCase() : '';

    const projected = incidents
      .map((inc) => {
        const row = projectSecurityIncident(inc, profileMap);

        if (searchLower) {
          const matches =
            row.reference.toLowerCase().includes(searchLower) ||
            row.category.toLowerCase().includes(searchLower) ||
            row.location.toLowerCase().includes(searchLower) ||
            (!row.anonymous && row.reporterName && row.reporterName.toLowerCase().includes(searchLower));
          if (!matches) return null;
        }

        return row;
      })
      .filter(Boolean);

    res.json({ incidents: projected });
  } catch (err) {
    next(err);
  }
});

// GET /api/incidents/:id — Security staff: get one incident with audit history
router.get(
  '/:id',
  authenticate,
  authorize('security'),
  validateUuidParam('id'),
  async (req, res, next) => {
    try {
      const { data: incident, error } = await req.supabase
        .from('incidents')
        .select('id, reference, category, location, description, status, anonymous, created_at, updated_at, reporter_id, assigned_to')
        .eq('id', req.params.id)
        .single();

      if (error || !incident) {
        return res.status(404).json({ error: 'Incident not found.' });
      }

      const { data: history } = await req.supabase
        .from('incident_updates')
        .select('previous_status, new_status, note, created_at')
        .eq('incident_id', incident.id)
        .order('created_at', { ascending: true });

      let reporterInfo = null;
      if (!incident.anonymous && incident.reporter_id) {
        const { data: rp } = await req.supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', incident.reporter_id)
          .single();
        reporterInfo = rp || null;
      }

      let assignedInfo = null;
      if (incident.assigned_to) {
        const { data: ap } = await req.supabase
          .from('profiles')
          .select('id, full_name, email')
          .eq('id', incident.assigned_to)
          .single();
        assignedInfo = ap || null;
      }

      res.json({
        incident: {
          id: incident.id,
          reference: incident.reference,
          category: incident.category,
          location: incident.location,
          description: incident.description,
          status: incident.status,
          anonymous: incident.anonymous,
          created_at: incident.created_at,
          updated_at: incident.updated_at,
          assigned_to: incident.assigned_to,
          reporterInfo,
          assignedInfo,
        },
        statusHistory: history || [],
      });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/incidents/:id/status — Security staff: atomic status update + audit log
router.patch(
  '/:id/status',
  authenticate,
  authorize('security'),
  validateUuidParam('id'),
  requireFields(['status']),
  async (req, res, next) => {
    try {
      const { status, note } = req.body;

      if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status value.' });
      }

      if (note !== undefined && note !== null && typeof note !== 'string') {
        return res.status(400).json({ error: 'Note must be a text string.' });
      }
      if (typeof note === 'string' && note.trim().length > 500) {
        return res.status(400).json({ error: 'Note cannot exceed 500 characters.' });
      }

      const { data, error } = await req.supabase.rpc('update_incident_status_with_audit', {
        p_incident_id: req.params.id,
        p_new_status: status,
        p_note: note ? note.trim() : null,
      });

      if (error) {
        if (error.message?.includes('Incident not found')) {
          return res.status(404).json({ error: 'Incident not found.' });
        }
        throw error;
      }

      const updated = Array.isArray(data) ? data[0] : data;
      res.json({ incident: updated });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/incidents/:id/assign — Security staff: atomic officer assignment/unassignment
router.patch(
  '/:id/assign',
  authenticate,
  authorize('security'),
  validateUuidParam('id'),
  async (req, res, next) => {
    try {
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({ error: 'Invalid request body.' });
      }

      const { officer_id } = req.body;

      // null or undefined unassigns; otherwise must be a valid UUID
      if (officer_id !== null && officer_id !== undefined && officer_id !== '') {
        if (!isValidUuid(officer_id)) {
          return res.status(400).json({ error: 'Invalid officer_id format.' });
        }
      }

      const targetOfficerId = officer_id && officer_id !== '' ? officer_id.trim() : null;

      const { data, error } = await req.supabase.rpc('assign_incident_officer_with_audit', {
        p_incident_id: req.params.id,
        p_officer_id: targetOfficerId,
      });

      if (error) {
        if (error.message?.includes('Incident not found')) {
          return res.status(404).json({ error: 'Incident not found.' });
        }
        if (error.message?.includes('Invalid officer')) {
          return res.status(400).json({ error: 'Selected officer is not a verified security staff member.' });
        }
        throw error;
      }

      const updated = Array.isArray(data) ? data[0] : data;
      res.json({
        incident: {
          id: updated.id,
          reference: updated.reference,
          assigned_to: updated.assigned_to,
          status: updated.status,
        },
        assignedName: updated.officer_name || null,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;

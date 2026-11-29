# API Documentation

All endpoints are served under `/api`. Protected endpoints require `Authorization: Bearer <supabase_access_token>` and execute queries through a per-request user-scoped Supabase client (`req.supabase`) enforcing PostgreSQL RLS.

---

## Health & Readiness (Public)
- `GET /api/health` — Returns `{ status: "ok", service: "SafeCampus API", environment, timestamp }`. No secrets or PII.
- `GET /api/ready` — Verifies Supabase Auth health endpoint connectivity (`200` ready / `503` degraded).

## Auth & Profile (Authenticated)
- `GET /api/auth/me` — Returns `{ user: { id, full_name, email, role } }`.
- `GET /api/profile` — Returns `{ profile: { id, full_name, email, role } }`.
- `PATCH /api/profile` — Updates `full_name` (string, 2–100 chars). Role/email changes are blocked.

## Incidents
- `POST /api/incidents` *(Student, rate-limited 20/hr)* — Validates `category` (allowlist), `location` (2–200 chars), `description` (10–1500 chars), `anonymous` (strictly boolean). Calls `create_incident_with_audit`.
- `GET /api/incidents/mine` *(Student)* — Returns only the student's own reports with `assignedToName` resolved from assignment snapshots.
- `GET /api/incidents/mine/:id` *(Student, UUID param)* — Returns own report + `statusHistory` (excluding internal security `note`).
- `GET /api/incidents/officers` *(Security)* — Lists verified `security` role profiles (`id`, `full_name`).
- `GET /api/incidents` *(Security)* — Lists/filters incidents (`?search=&status=&category=`). Withholds `reporter_id` and `reporterName` (`null`) when `anonymous: true`.
- `GET /api/incidents/:id` *(Security, UUID param)* — Returns incident details + `statusHistory`. Withholds `reporterInfo` (`null`) when `anonymous: true`.
- `PATCH /api/incidents/:id/status` *(Security, UUID param)* — Validates `status` allowlist and optional `note` (max 500 chars). Calls `update_incident_status_with_audit`.
- `PATCH /api/incidents/:id/assign` *(Security, UUID param)* — Validates `officer_id` (`null` or valid UUID). Calls `assign_incident_officer_with_audit` (verifies officer role in PostgreSQL; ignores client-supplied names).

## Analytics & Campus (Authenticated)
- `GET /api/analytics/summary` — Calls `get_analytics_summary()`. Suppresses location groups with `< 3` reports for non-security users.
- `GET /api/campus/facilities` — Explicit projection of `campus_facilities` (`is_demo = true`).
- `GET /api/campus/zones` — Explicit projection of `campus_zones`.

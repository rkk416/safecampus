# Database Schema, RLS & Privacy Architecture

SafeCampus uses 6 relational tables in `public` plus an internal `private` schema (not exposed by PostgREST) for non-recursive RLS evaluation.

---

## Tables
1. **`profiles`** — `id` (PK, FK → `auth.users.id`), `full_name`, `email`, `role` (`'student'` | `'security'`), `created_at`, `updated_at`.
2. **`incidents`** — `id` (PK), `reference` (UNIQUE), `reporter_id` (FK → `profiles.id`), `category`, `location`, `description`, `anonymous`, `status`, `assigned_to` (FK → `profiles.id`), `created_at`, `updated_at`.
3. **`incident_assignments`** — Audit trail of officer assignments & unassignments (`incident_id`, `officer_id`, `officer_name`, `assigned_by`, `created_at`).
4. **`incident_updates`** — Audit trail of status transitions (`incident_id`, `previous_status`, `new_status`, `updated_by`, `note`, `created_at`).
5. **`campus_zones`** & **`campus_facilities`** — Fictional demonstration spatial data (`is_demo = true`).

---

## Non-Recursive RLS Design
- `private.is_security_staff()` (`SECURITY DEFINER`, `SET search_path = public, pg_temp`) lives in the `private` schema so it is **never** exposed as a PostgREST RPC endpoint, while allowing RLS policies on `public.profiles` and `public.incidents` to check security role without recursive self-queries.
- Column-level grants (`GRANT UPDATE (full_name) ON public.profiles TO authenticated`) plus the `protect_profile_fields()` trigger prevent students from altering `role`, `email`, or `id`.
- `promote_to_security(target_email)` is `SECURITY DEFINER` with `SET search_path = public, pg_temp` and `REVOKE ALL FROM PUBLIC, anon, authenticated`.

---

## Atomic Audit Logging & Aggregation RPCs
- `create_incident_with_audit(p_category, p_location, p_description, p_anonymous)` — Inserts incident + initial `'Submitted'` history row in one transaction.
- `update_incident_status_with_audit(p_incident_id, p_new_status, p_note)` — Verifies security role, updates status, and logs `incident_updates` atomically.
- `assign_incident_officer_with_audit(p_incident_id, p_officer_id)` — Verifies security role, validates `p_officer_id` has `role = 'security'` in `profiles` (or `NULL` to unassign), updates `assigned_to`, and logs `incident_assignments` atomically.
- `get_analytics_summary()` — Aggregates totals, categories, 7-day trend, and locations in PostgreSQL. Suppresses location groups with `< 3` reports for non-security users.

---

## Anonymous Reporting Privacy
- `reporter_id` is stored privately for ownership (`My Reports` RLS) and audit integrity.
- Express routes strip `reporter_id`, `reporterName`, and `reporterInfo` (`null`) for all `anonymous = true` reports—including in Security Response Desk lists and detail views.
- Analytics never returns reporter identifiers or incident descriptions.

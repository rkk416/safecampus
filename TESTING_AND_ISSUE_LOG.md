# SafeCampus — Testing & Issue Log

## 1. Local Automated & Production Checks Executed

| Check | Command / Scope | Result |
|---|---|---|
| ESLint (`npm run lint`) | `src/` (browser) + `server/` (node) | **PASS** — 0 errors, 0 warnings |
| Automated Security Tests (`npm test`) | `node --test server/tests/security.test.js` (7 tests: UUID/field validation, role `authorize` 401/403, fail-closed auth, anonymous projection stripping `reporter_id` & `reporterName`, `/api/health`, unknown API JSON 404) | **PASS** — 7/7 passed |
| Production Build (`npm run build`) | `vite build` → `dist/` | **PASS** — built in 264ms |
| Express Production Startup | `NODE_ENV=production PORT=3098 node server/index.js` | **PASS** — `/api/health` HTTP 200, `/dashboard` SPA fallback HTTP 200 |

---

## 2. Security Vulnerabilities Fixed

1. **Unrestricted `promote_to_security()` RPC:** Added `SET search_path = public, pg_temp` and `REVOKE ALL FROM PUBLIC, anon, authenticated`.
2. **Recursive `profiles` RLS:** Moved role check to `private.is_security_staff()` in a non-exposed `private` schema; added `GRANT UPDATE (full_name)` and `protect_profile_fields()` trigger.
3. **Service-role RLS bypass (`supabaseAdmin || anonClient`):** Replaced with per-request user-scoped `req.supabase = createUserClient(token)` so PostgreSQL RLS enforces every query.
4. **Non-atomic audit logging:** Created `create_incident_with_audit`, `update_incident_status_with_audit`, and `assign_incident_officer_with_audit` PostgreSQL functions.
5. **Anonymous reporter leakage:** Stripped `reporter_id`, `reporterName`, and `reporterInfo` for `anonymous: true` incidents across security list & detail endpoints.
6. **Unvalidated officer assignment & boolean truthiness:** Validated `officer_id` UUID & `role = 'security'` in PostgreSQL (resolving `officer_name` from `profiles`), and required strict `typeof anonymous === 'boolean'`.
7. **Node-side full-table analytics & low-count location leakage:** Moved aggregation to `get_analytics_summary()` in PostgreSQL and suppressed `< 3`-report location groups for non-security users.
8. **Express proxy/CSP/readiness:** Added `app.set('trust proxy', 1)`, production Helmet CSP, and `/api/ready`.

---

## 3. Manual Verification Still Requiring Live Supabase Credentials

Because live Supabase credentials were unavailable during this run, verify the following after executing `SUPABASE_SETUP.sql` and setting `.env`:
1. **Auth & Signup:** Register a student account, confirm `profiles.role = 'student'`, test sign in/out, session persistence, and expired/invalid credentials.
2. **Role Promotion & RBAC:** Run `SELECT public.promote_to_security('...')` in SQL Editor; verify student calling `/rest/v1/rpc/promote_to_security` or `/api/incidents` is rejected (`403` / permission denied), while security staff succeeds.
3. **Incidents & Privacy:** Submit both identified and anonymous incidents; confirm `My Reports` shows only own incidents, Security Desk hides `reporterName`/`reporterInfo` on anonymous reports, and status/assignment updates persist with audit rows.
4. **Analytics & Atlas:** Confirm `Signal Atlas` (`/hotspots`) suppresses `< 3`-report locations for students and `Campus Atlas` (`/atlas`) loads seeded `campus_facilities`.

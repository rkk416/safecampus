# Supabase Setup Guide

Follow these steps to connect SafeCampus to a new Supabase project.

---

## 1. Create a Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and click **New project**.
2. Choose your organization, name the project (e.g., `safecampus`), set a strong database password, and select a region.
3. Wait for provisioning to finish.

## 2. Run the SQL Setup Script (or Ordered Migrations)
Option A — **Single Script (Recommended for Supabase SQL Editor):**
1. Open **SQL Editor** → **New query**.
2. Copy the entire contents of [`SUPABASE_SETUP.sql`](./SUPABASE_SETUP.sql) and click **Run**.

Option B — **Ordered Migration Files:**
Run the files in `supabase/migrations/` in exact numerical order:
1. `001_initial_schema.sql` — `private` schema, 6 tables, constraints, and indexes.
2. `002_rls_policies.sql` — `private.is_security_staff()`, column-level grants, and non-recursive RLS policies.
3. `003_functions_and_triggers.sql` — `handle_new_user()`, `protect_profile_fields()`, `promote_to_security()`, atomic incident/status/assignment RPCs, and `get_analytics_summary()`.
4. `004_seed_demo_campus_data.sql` — Fictional demonstration campus facilities (`is_demo = true`).

## 3. Get Your API Credentials
1. Go to **Project Settings → API**.
2. Copy:
   - **Project URL** → `VITE_SUPABASE_URL` and `SUPABASE_URL`
   - **anon / public** key → `VITE_SUPABASE_ANON_KEY` and `SUPABASE_ANON_KEY`
3. Note: Normal application routes use the anon key + the authenticated user's JWT (`req.supabase`) so RLS is enforced on every query. `SUPABASE_SERVICE_ROLE_KEY` is not required for standard operation.

## 4. Authentication Settings
1. Go to **Authentication → Providers → Email** and ensure **Email** is enabled.
2. For production, keep **Confirm email** enabled. For local testing, you may toggle it off temporarily.

## 5. Administrator-Controlled Security Account Promotion
All new registrations receive the `student` role automatically (user signup metadata cannot override `role`), and `public.promote_to_security(text)` is revoked from `PUBLIC`, `anon`, and `authenticated`.

To promote a verified account to `security` staff:
1. Register the account in the SafeCampus UI (e.g., `security@campus.edu`) and confirm its email.
2. Open **Supabase SQL Editor** (runs with database administrator privileges) and execute:
   ```sql
   SELECT public.promote_to_security('security@campus.edu');
   ```
3. Have the user sign out and sign back in so the UI loads the updated `security` role from `/api/auth/me`.

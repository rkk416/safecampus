-- =============================================================================
-- 001_initial_schema.sql — SafeCampus Core Relational Tables & Indexes
-- =============================================================================

-- Private schema for internal RLS helpers (not exposed by PostgREST API)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- 1. Profiles (linked 1-to-1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   text NOT NULL DEFAULT '',
  email       text NOT NULL DEFAULT '',
  role        text NOT NULL DEFAULT 'student'
                   CHECK (role IN ('student', 'security')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- 2. Incidents
CREATE TABLE IF NOT EXISTS public.incidents (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference       text UNIQUE NOT NULL,
  reporter_id     uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  category        text NOT NULL
                       CHECK (category IN (
                         'Harassment', 'Theft', 'Bullying', 'Physical Violence',
                         'Suspicious Activity', 'Infrastructure Issues', 'Other'
                       )),
  location        text NOT NULL,
  description     text NOT NULL,
  anonymous       boolean NOT NULL DEFAULT false,
  status          text NOT NULL DEFAULT 'Submitted'
                       CHECK (status IN ('Submitted', 'Under Review', 'In Progress', 'Resolved')),
  assigned_to     uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- 3. Incident Assignments (audit history of assign & unassign events)
CREATE TABLE IF NOT EXISTS public.incident_assignments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id  uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  officer_id   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  officer_name text,
  assigned_by  uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- 4. Incident Updates (audit history of status changes)
CREATE TABLE IF NOT EXISTS public.incident_updates (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id     uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  previous_status text,
  new_status      text NOT NULL
                       CHECK (new_status IN ('Submitted', 'Under Review', 'In Progress', 'Resolved')),
  updated_by      uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  note            text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- 5. Campus Zones (demonstration spatial zones)
CREATE TABLE IF NOT EXISTS public.campus_zones (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  description text,
  is_demo     boolean NOT NULL DEFAULT true
);

-- 6. Campus Facilities (demonstration buildings & safety points)
CREATE TABLE IF NOT EXISTS public.campus_facilities (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code        text NOT NULL,
  name        text NOT NULL,
  zone        text NOT NULL,
  category    text NOT NULL,
  description text,
  facilities  text[] DEFAULT '{}',
  coord_x     numeric(5,2),
  coord_y     numeric(5,2),
  is_demo     boolean NOT NULL DEFAULT true
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role         ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_incidents_reporter    ON public.incidents(reporter_id);
CREATE INDEX IF NOT EXISTS idx_incidents_status      ON public.incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_category    ON public.incidents(category);
CREATE INDEX IF NOT EXISTS idx_incidents_created_at  ON public.incidents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_incident_updates_inc  ON public.incident_updates(incident_id);
CREATE INDEX IF NOT EXISTS idx_incident_assign_inc   ON public.incident_assignments(incident_id);

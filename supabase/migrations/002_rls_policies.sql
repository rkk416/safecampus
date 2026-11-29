-- =============================================================================
-- 002_rls_policies.sql — Non-Recursive Row Level Security & Column Grants
-- =============================================================================

-- Trusted internal helper in non-exposed private schema to avoid recursive RLS
-- on public.profiles. Never exposed as a public RPC endpoint.
CREATE OR REPLACE FUNCTION private.is_security_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'security'
  );
$$;

REVOKE ALL ON FUNCTION private.is_security_staff() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_security_staff() TO authenticated;

-- Enable RLS on all application tables
ALTER TABLE public.profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidents            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_updates     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_zones         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_facilities    ENABLE ROW LEVEL SECURITY;

-- Drop any pre-existing policies cleanly
DO $$ DECLARE r RECORD;
BEGIN
  FOR r IN SELECT policyname, tablename FROM pg_policies
           WHERE schemaname = 'public' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- -----------------------------------------------------------------------
-- COLUMN-LEVEL PRIVILEGES (Defense-in-depth against self-promotion)
-- -----------------------------------------------------------------------
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name) ON public.profiles TO authenticated;

REVOKE UPDATE, DELETE ON public.incidents FROM authenticated;
GRANT UPDATE (status, assigned_to, updated_at) ON public.incidents TO authenticated;

REVOKE UPDATE, DELETE ON public.incident_assignments FROM authenticated;
REVOKE UPDATE, DELETE ON public.incident_updates FROM authenticated;

-- -----------------------------------------------------------------------
-- PROFILES POLICIES (Non-recursive)
-- -----------------------------------------------------------------------
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own student profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'student');

CREATE POLICY "Security staff can read all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (private.is_security_staff());

CREATE POLICY "Users can update own full_name"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- -----------------------------------------------------------------------
-- INCIDENTS POLICIES
-- -----------------------------------------------------------------------
CREATE POLICY "Students can create own incidents"
  ON public.incidents FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reporter_id
    AND status = 'Submitted'
    AND assigned_to IS NULL
  );

CREATE POLICY "Students can read own incidents"
  ON public.incidents FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_id);

CREATE POLICY "Security staff can read all incidents"
  ON public.incidents FOR SELECT
  TO authenticated
  USING (private.is_security_staff());

CREATE POLICY "Security staff can update incidents"
  ON public.incidents FOR UPDATE
  TO authenticated
  USING (private.is_security_staff())
  WITH CHECK (private.is_security_staff());

-- -----------------------------------------------------------------------
-- INCIDENT ASSIGNMENTS POLICIES
-- -----------------------------------------------------------------------
CREATE POLICY "Security staff can read all assignments"
  ON public.incident_assignments FOR SELECT
  TO authenticated
  USING (private.is_security_staff());

CREATE POLICY "Security staff can insert assignments"
  ON public.incident_assignments FOR INSERT
  TO authenticated
  WITH CHECK (private.is_security_staff() AND assigned_by = auth.uid());

CREATE POLICY "Students can read assignments for own incidents"
  ON public.incident_assignments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.incidents
      WHERE id = incident_id AND reporter_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------
-- INCIDENT UPDATES POLICIES
-- -----------------------------------------------------------------------
CREATE POLICY "Security staff can read all updates"
  ON public.incident_updates FOR SELECT
  TO authenticated
  USING (private.is_security_staff());

CREATE POLICY "Security staff can insert updates"
  ON public.incident_updates FOR INSERT
  TO authenticated
  WITH CHECK (private.is_security_staff() AND updated_by = auth.uid());

CREATE POLICY "Students can insert initial submission audit"
  ON public.incident_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    previous_status IS NULL
    AND new_status = 'Submitted'
    AND updated_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.incidents
      WHERE id = incident_id AND reporter_id = auth.uid()
    )
  );

CREATE POLICY "Students can read status history for own incidents"
  ON public.incident_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.incidents
      WHERE id = incident_id AND reporter_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------
-- CAMPUS ZONES & FACILITIES POLICIES
-- -----------------------------------------------------------------------
CREATE POLICY "Authenticated users can read campus zones"
  ON public.campus_zones FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can read campus facilities"
  ON public.campus_facilities FOR SELECT
  TO authenticated
  USING (true);

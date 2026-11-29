-- =============================================================================
-- 003_functions_and_triggers.sql — Triggers, Role Promotion & Atomic RPCs
-- =============================================================================

-- -----------------------------------------------------------------------
-- 1. AUTO-CREATE PROFILE ON SIGNUP (Always 'student', ignores metadata role)
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), ''),
    'student'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------
-- 2. PROTECT SENSITIVE PROFILE COLUMNS FROM USER UPDATES
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Permission denied: role cannot be modified by users.';
    END IF;
    IF NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'Permission denied: email must be updated through authentication settings.';
    END IF;
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Permission denied: profile id cannot be modified.';
    END IF;
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS profiles_protect_and_timestamp ON public.profiles;
CREATE TRIGGER profiles_protect_and_timestamp
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_fields();

-- -----------------------------------------------------------------------
-- 3. AUTO-UPDATE updated_at ON INCIDENTS
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS incidents_updated_at ON public.incidents;
CREATE TRIGGER incidents_updated_at
  BEFORE UPDATE ON public.incidents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- -----------------------------------------------------------------------
-- 4. ADMIN-ONLY ROLE PROMOTION (Revoked from PUBLIC, anon, authenticated)
-- Usage in Supabase SQL Editor:
--   SELECT public.promote_to_security('officer@campus.edu');
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.promote_to_security(target_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  target_id uuid;
BEGIN
  SELECT id INTO target_id
  FROM public.profiles
  WHERE lower(email) = lower(trim(target_email));

  IF target_id IS NULL THEN
    RETURN 'ERROR: No profile found for ' || target_email;
  END IF;

  UPDATE public.profiles
  SET role = 'security', updated_at = now()
  WHERE id = target_id;

  RETURN 'SUCCESS: ' || target_email || ' promoted to security staff.';
END;
$$;

REVOKE ALL ON FUNCTION public.promote_to_security(text) FROM PUBLIC, anon, authenticated;

-- -----------------------------------------------------------------------
-- 5. ATOMIC INCIDENT CREATION WITH AUDIT LOG (SECURITY INVOKER)
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_incident_with_audit(
  p_category    text,
  p_location    text,
  p_description text,
  p_anonymous   boolean DEFAULT false
)
RETURNS TABLE (
  id         uuid,
  reference  text,
  category   text,
  location   text,
  status     text,
  anonymous  boolean,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id   uuid := auth.uid();
  v_reference text;
  v_created   public.incidents%ROWTYPE;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  v_reference := 'SC-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  INSERT INTO public.incidents (
    reference, reporter_id, category, location, description, anonymous, status, assigned_to
  ) VALUES (
    v_reference,
    v_user_id,
    p_category,
    trim(p_location),
    trim(p_description),
    COALESCE(p_anonymous, false),
    'Submitted',
    NULL
  )
  RETURNING * INTO v_created;

  INSERT INTO public.incident_updates (
    incident_id, previous_status, new_status, updated_by, note
  ) VALUES (
    v_created.id,
    NULL,
    'Submitted',
    v_user_id,
    'Report submitted.'
  );

  RETURN QUERY
  SELECT
    v_created.id,
    v_created.reference,
    v_created.category,
    v_created.location,
    v_created.status,
    v_created.anonymous,
    v_created.created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.create_incident_with_audit(text, text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_incident_with_audit(text, text, text, boolean) TO authenticated;

-- -----------------------------------------------------------------------
-- 6. ATOMIC STATUS UPDATE WITH AUDIT LOG (SECURITY INVOKER)
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_incident_status_with_audit(
  p_incident_id uuid,
  p_new_status  text,
  p_note        text DEFAULT NULL
)
RETURNS TABLE (
  id         uuid,
  reference  text,
  status     text,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id    uuid := auth.uid();
  v_prev       text;
  v_updated    public.incidents%ROWTYPE;
BEGIN
  IF v_user_id IS NULL OR NOT private.is_security_staff() THEN
    RAISE EXCEPTION 'Forbidden: security staff role required.';
  END IF;

  SELECT i.status INTO v_prev
  FROM public.incidents i
  WHERE i.id = p_incident_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Incident not found.';
  END IF;

  UPDATE public.incidents
  SET status = p_new_status, updated_at = now()
  WHERE public.incidents.id = p_incident_id
  RETURNING * INTO v_updated;

  INSERT INTO public.incident_updates (
    incident_id, previous_status, new_status, updated_by, note
  ) VALUES (
    p_incident_id,
    v_prev,
    p_new_status,
    v_user_id,
    NULLIF(trim(COALESCE(p_note, '')), '')
  );

  RETURN QUERY
  SELECT v_updated.id, v_updated.reference, v_updated.status, v_updated.updated_at;
END;
$$;

REVOKE ALL ON FUNCTION public.update_incident_status_with_audit(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_incident_status_with_audit(uuid, text, text) TO authenticated;

-- -----------------------------------------------------------------------
-- 7. ATOMIC OFFICER ASSIGNMENT / UNASSIGNMENT WITH AUDIT LOG
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.assign_incident_officer_with_audit(
  p_incident_id uuid,
  p_officer_id  uuid DEFAULT NULL
)
RETURNS TABLE (
  id           uuid,
  reference    text,
  assigned_to  uuid,
  officer_name text,
  status       text
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id      uuid := auth.uid();
  v_officer_name text := NULL;
  v_updated      public.incidents%ROWTYPE;
BEGIN
  IF v_user_id IS NULL OR NOT private.is_security_staff() THEN
    RAISE EXCEPTION 'Forbidden: security staff role required.';
  END IF;

  PERFORM 1 FROM public.incidents i WHERE i.id = p_incident_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Incident not found.';
  END IF;

  IF p_officer_id IS NOT NULL THEN
    SELECT p.full_name INTO v_officer_name
    FROM public.profiles p
    WHERE p.id = p_officer_id AND p.role = 'security';

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Invalid officer: must be an active security staff member.';
    END IF;
  END IF;

  UPDATE public.incidents
  SET assigned_to = p_officer_id, updated_at = now()
  WHERE public.incidents.id = p_incident_id
  RETURNING * INTO v_updated;

  INSERT INTO public.incident_assignments (
    incident_id, officer_id, officer_name, assigned_by
  ) VALUES (
    p_incident_id,
    p_officer_id,
    COALESCE(v_officer_name, 'Unassigned'),
    v_user_id
  );

  RETURN QUERY
  SELECT
    v_updated.id,
    v_updated.reference,
    v_updated.assigned_to,
    v_officer_name,
    v_updated.status;
END;
$$;

REVOKE ALL ON FUNCTION public.assign_incident_officer_with_audit(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assign_incident_officer_with_audit(uuid, uuid) TO authenticated;

-- -----------------------------------------------------------------------
-- 8. PRIVACY-SAFE POSTGRESQL ANALYTICS AGGREGATION
-- Returns aggregate counts only; never returns reporter IDs or descriptions.
-- For non-security users, suppresses location groups with fewer than 3 reports.
-- -----------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_analytics_summary()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id        uuid := auth.uid();
  v_is_security    boolean;
  v_min_loc_count  int;
  v_total          int;
  v_resolved       int;
  v_in_progress    int;
  v_submitted      int;
  v_rate           int;
  v_categories     jsonb;
  v_locations      jsonb;
  v_hotspot_count  int;
  v_daily_trend    jsonb;
  v_last_7_count   int;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  v_is_security := private.is_security_staff();
  v_min_loc_count := CASE WHEN v_is_security THEN 1 ELSE 3 END;

  SELECT
    COUNT(*)::int,
    COUNT(*) FILTER (WHERE status = 'Resolved')::int,
    COUNT(*) FILTER (WHERE status IN ('Under Review', 'In Progress'))::int,
    COUNT(*) FILTER (WHERE status = 'Submitted')::int
  INTO v_total, v_resolved, v_in_progress, v_submitted
  FROM public.incidents;

  v_rate := CASE WHEN v_total > 0 THEN ROUND((v_resolved::numeric / v_total::numeric) * 100)::int ELSE 0 END;

  SELECT COALESCE(
    jsonb_agg(jsonb_build_object('category', cat, 'count', cnt) ORDER BY cnt DESC),
    '[]'::jsonb
  )
  INTO v_categories
  FROM (
    SELECT COALESCE(category, 'Other') AS cat, COUNT(*)::int AS cnt
    FROM public.incidents
    GROUP BY COALESCE(category, 'Other')
  ) c;

  SELECT COALESCE(
    jsonb_agg(jsonb_build_object('location', loc, 'count', cnt) ORDER BY cnt DESC),
    '[]'::jsonb
  )
  INTO v_locations
  FROM (
    SELECT COALESCE(NULLIF(trim(location), ''), 'Unspecified') AS loc, COUNT(*)::int AS cnt
    FROM public.incidents
    GROUP BY COALESCE(NULLIF(trim(location), ''), 'Unspecified')
    HAVING COUNT(*) >= v_min_loc_count
  ) l;

  SELECT COUNT(*)::int
  INTO v_hotspot_count
  FROM (
    SELECT COALESCE(NULLIF(trim(location), ''), 'Unspecified') AS loc, COUNT(*)::int AS cnt
    FROM public.incidents
    GROUP BY COALESCE(NULLIF(trim(location), ''), 'Unspecified')
    HAVING COUNT(*) >= GREATEST(2, v_min_loc_count)
  ) h;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'label', to_char(d.day, 'Dy'),
        'fullDate', to_char(d.day, 'YYYY-MM-DD'),
        'count', COALESCE(c.cnt, 0)
      )
      ORDER BY d.day
    ),
    '[]'::jsonb
  )
  INTO v_daily_trend
  FROM (
    SELECT generate_series(
      date_trunc('day', now()) - interval '6 days',
      date_trunc('day', now()),
      interval '1 day'
    ) AS day
  ) d
  LEFT JOIN (
    SELECT date_trunc('day', created_at) AS day, COUNT(*)::int AS cnt
    FROM public.incidents
    WHERE created_at >= date_trunc('day', now()) - interval '6 days'
    GROUP BY date_trunc('day', created_at)
  ) c ON c.day = d.day;

  SELECT COUNT(*)::int
  INTO v_last_7_count
  FROM public.incidents
  WHERE created_at >= date_trunc('day', now()) - interval '6 days';

  RETURN jsonb_build_object(
    'total', v_total,
    'resolved', v_resolved,
    'inProgress', v_in_progress,
    'submitted', v_submitted,
    'resolutionRate', v_rate,
    'hotspotCount', v_hotspot_count,
    'last7DaysCount', v_last_7_count,
    'locationSuppressionThreshold', v_min_loc_count,
    'categoryStats', v_categories,
    'locationStats', v_locations,
    'dailyTrend', v_daily_trend
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_analytics_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_analytics_summary() TO authenticated;

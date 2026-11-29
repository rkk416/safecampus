// server/config/supabase.js
// User-scoped Supabase client factory + Auth verification client.
// Normal database operations MUST use createUserClient(accessToken) so RLS
// enforces user-level permissions on every query.
// Never silently fall back to a service-role client.

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY?.trim();

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('[Supabase] Missing required SUPABASE_URL or SUPABASE_ANON_KEY environment variables.');
  process.exit(1);
}

// Public/Anon client used strictly for JWT verification (auth.getUser) and readiness checks.
export const supabaseAuth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Per-request user-scoped client: attaches the verified JWT in Authorization header
// so PostgreSQL Row Level Security (RLS) evaluates with auth.uid() = user.id.
export function createUserClient(accessToken) {
  if (!accessToken || typeof accessToken !== 'string') {
    throw new Error('Cannot create user-scoped Supabase client without a valid access token.');
  }

  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

export const supabaseUrl = SUPABASE_URL;

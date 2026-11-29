// server/middleware/authenticate.js
// Verifies the Supabase JWT from the Authorization header, creates a user-scoped
// Supabase client (req.supabase) that enforces RLS, and loads req.profile.

import { supabaseAuth, createUserClient } from '../config/supabase.js';

export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  try {
    const { data, error } = await supabaseAuth.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    }

    const userClient = createUserClient(token);

    // Fetch profile through user-scoped client (enforced by "Users can read own profile" RLS)
    const { data: profile, error: profileError } = await userClient
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(401).json({ error: 'User profile not found. Please contact support.' });
    }

    req.user = data.user;
    req.token = token;
    req.supabase = userClient;
    req.profile = profile;
    next();
  } catch (err) {
    console.error('[Auth] JWT verification error:', err.message);
    return res.status(500).json({ error: 'Authentication service error.' });
  }
}

/* eslint-disable react-refresh/only-export-components */
// src/context/AuthContext.jsx
// Supabase-backed authentication context.
//
// Flow:
//  1. On mount, restores the existing session from Supabase storage and loads /api/auth/me.
//  2. login() awaits Supabase signIn AND /api/auth/me before returning success,
//     preventing premature navigation to /dashboard while user is still null.
//  3. Listens for auth state changes (TOKEN_REFRESHED, SIGNED_OUT, etc.).

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../api/supabaseClient.js';
import { signIn, signOut, registerStudent } from '../api/auth.js';
import { api } from '../api/client.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);  // { id, full_name, email, role }
  const [loading, setLoading] = useState(true);  // true while restoring initial session

  async function loadProfile(accessToken) {
    const data = await api.get('/auth/me', accessToken);
    return data.user;
  }

  useEffect(() => {
    let active = true;

    // 1. Restore session on mount
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const token = data?.session?.access_token;
      if (token) {
        try {
          const profile = await loadProfile(token);
          if (active) setUser(profile || null);
        } catch {
          if (active) setUser(null);
        }
      }
      if (active) setLoading(false);
    });

    // 2. React to subsequent auth events (token refresh, sign-out, cross-tab sign-in)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!active || event === 'INITIAL_SESSION') return;

        if (event === 'SIGNED_OUT' || !session?.access_token) {
          setUser(null);
          return;
        }

        if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          try {
            const profile = await loadProfile(session.access_token);
            if (active && profile) setUser(profile);
          } catch {
            if (active) setUser(null);
          }
        }
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Login with email and password — loads backend profile before resolving
  const login = async (email, password) => {
    try {
      const authData = await signIn(email.trim().toLowerCase(), password);
      const accessToken = authData?.session?.access_token;

      if (!accessToken) {
        return {
          success: false,
          message: 'Authentication succeeded, but no session token was returned.',
        };
      }

      try {
        const profile = await loadProfile(accessToken);
        if (!profile) {
          await signOut().catch(() => {});
          return {
            success: false,
            message: 'Unable to load your account profile from the server.',
          };
        }
        setUser(profile);
        return { success: true };
      } catch (profileErr) {
        // Surface the backend's actual error (e.g., 401 or 500) and clear half-authenticated state
        await signOut().catch(() => {});
        setUser(null);
        return {
          success: false,
          message: profileErr.message || 'Failed to verify your session with the server.',
        };
      }
    } catch (err) {
      return { success: false, message: err.message || 'Invalid email or password.' };
    }
  };

  // Register a new student account
  const register = async (email, password, fullName) => {
    try {
      const regData = await registerStudent(email.trim().toLowerCase(), password, fullName.trim());

      // If email confirmation is disabled, Supabase returns an active session immediately
      if (regData?.session?.access_token) {
        try {
          const profile = await loadProfile(regData.session.access_token);
          if (profile) {
            setUser(profile);
            return { success: true, requiresConfirmation: false };
          }
        } catch {
          // Fall through to ask user to sign in
        }
      }

      return {
        success: true,
        requiresConfirmation: true,
        message: 'Account created. Check your email to confirm before signing in.',
      };
    } catch (err) {
      return { success: false, message: err.message || 'Registration failed.' };
    }
  };

  const logout = async () => {
    try {
      await signOut();
    } catch {
      // Clear local state even if signOut fails
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

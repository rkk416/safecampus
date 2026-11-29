/* eslint-disable react-refresh/only-export-components */
// src/context/AuthContext.jsx
// Supabase-backed authentication context.
// Replaces the old hardcoded DEMO_USERS system.
//
// Flow:
//  1. On mount, restores the existing session from Supabase storage.
//  2. Fetches the user's profile (role, name) from /api/auth/me.
//  3. Listens for auth state changes (login, logout, token refresh).
//  4. Provides login(), register(), logout(), user, and loading state.

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../api/supabaseClient.js';
import { signIn, signOut, registerStudent } from '../api/auth.js';
import { api } from '../api/client.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);  // { id, full_name, email, role }
  const [loading, setLoading] = useState(true);  // true while restoring session

  // Fetch the backend profile (/api/auth/me) using the current session token
  async function loadProfile(accessToken) {
    try {
      const data = await api.get('/auth/me', accessToken);
      return data.user;
    } catch {
      return null;
    }
  }

  // On mount: restore session and load profile
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data?.session?.access_token) {
        const profile = await loadProfile(data.session.access_token);
        setUser(profile || null);
      }
      setLoading(false);
    });

    // Listen for future auth events (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.access_token) {
          const profile = await loadProfile(session.access_token);
          setUser(profile || null);
        } else {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Login with email and password
  const login = async (email, password) => {
    try {
      await signIn(email.trim().toLowerCase(), password);
      // onAuthStateChange will fire and load the profile automatically
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message || 'Invalid email or password.' };
    }
  };

  // Register a new student account
  const register = async (email, password, fullName) => {
    try {
      await registerStudent(email.trim().toLowerCase(), password, fullName.trim());
      return {
        success: true,
        message: 'Account created. Check your email to confirm before signing in.',
      };
    } catch (err) {
      return { success: false, message: err.message || 'Registration failed.' };
    }
  };

  // Logout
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

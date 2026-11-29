// src/api/auth.js
// Authentication helpers using Supabase Auth directly (not through Express).
// The backend only receives the resulting JWT; it does not handle passwords.

import { supabase } from './supabaseClient.js';

// Register a new student account
export async function registerStudent(email, password, fullName) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });

  if (error) throw error;
  return data;
}

// Sign in with email and password
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

// Sign out
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// Get the current session (returns null if not logged in)
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

// Listen for auth state changes (login, logout, token refresh)
export function onAuthStateChange(callback) {
  const { data: subscription } = supabase.auth.onAuthStateChange(callback);
  return subscription;
}

// src/api/client.js
// Central HTTP client for all backend API calls.
// Automatically attaches the Supabase JWT from the current session.
// Returns parsed JSON or throws a formatted error.

import { supabase } from './supabaseClient.js';

const API_BASE = '/api';

// Make an authenticated API request.
// token is optional — if not provided, tries to get current session token.
export async function apiRequest(method, path, body = null, token = null) {
  // Get the current user's access token from Supabase session
  let accessToken = token;
  if (!accessToken) {
    const { data } = await supabase.auth.getSession();
    accessToken = data?.session?.access_token || null;
  }

  const headers = {
    'Content-Type': 'application/json',
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const options = {
    method,
    headers,
  };

  if (body && method !== 'GET') {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${path}`, options);

  // Parse response body
  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export const api = {
  get:    (path, token) => apiRequest('GET',    path, null, token),
  post:   (path, body, token) => apiRequest('POST',   path, body, token),
  patch:  (path, body, token) => apiRequest('PATCH',  path, body, token),
  delete: (path, token) => apiRequest('DELETE', path, null, token),
};

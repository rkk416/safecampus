// src/api/client.js
// Central HTTP client for all backend API calls.
// Automatically attaches the Supabase JWT from the current session,
// and retries once after refreshing the session if a 401 is returned.

import { supabase } from './supabaseClient.js';

const API_BASE = '/api';

async function executeFetch(method, path, body, accessToken) {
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

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  return { response, data };
}

export async function apiRequest(method, path, body = null, token = null) {
  let accessToken = token;
  if (!accessToken) {
    const { data } = await supabase.auth.getSession();
    accessToken = data?.session?.access_token || null;
  }

  let { response, data } = await executeFetch(method, path, body, accessToken);

  // If 401 and caller did not pin an explicit token, try refreshing the Supabase session once
  if (response.status === 401 && !token) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    const freshToken = refreshed?.session?.access_token || null;
    if (freshToken && freshToken !== accessToken) {
      ({ response, data } = await executeFetch(method, path, body, freshToken));
    }
  }

  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  get:    (path, token)       => apiRequest('GET',    path, null, token),
  post:   (path, body, token) => apiRequest('POST',   path, body, token),
  patch:  (path, body, token) => apiRequest('PATCH',  path, body, token),
  delete: (path, token)       => apiRequest('DELETE', path, null, token),
};

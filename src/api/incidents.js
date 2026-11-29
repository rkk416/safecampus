// src/api/incidents.js
// Incident API service functions used by frontend pages.

import { api } from './client.js';

// Submit a new incident report (student)
export async function submitIncident(incidentData) {
  return api.post('/incidents', incidentData);
}

// Get the current student's own reports
export async function getMyIncidents() {
  return api.get('/incidents/mine');
}

// Get one of the current student's incidents by ID
export async function getMyIncident(id) {
  return api.get(`/incidents/mine/${id}`);
}

// Security: get all incidents with optional filters
export async function getAllIncidents(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status   && filters.status   !== 'All') params.set('status',   filters.status);
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters.search)                                  params.set('search',   filters.search);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return api.get(`/incidents${qs}`);
}

// Security: get one incident by ID with full audit history
export async function getIncident(id) {
  return api.get(`/incidents/${id}`);
}

// Security: update incident status
export async function updateIncidentStatus(id, status, note = '') {
  return api.patch(`/incidents/${id}/status`, { status, note });
}

// Security: list verified security staff profiles for officer assignment
export async function getSecurityOfficers() {
  return api.get('/incidents/officers');
}

// Security: assign or unassign an officer (officer_name is resolved server-side from profiles)
export async function assignIncident(id, officerId) {
  return api.patch(`/incidents/${id}/assign`, { officer_id: officerId || null });
}

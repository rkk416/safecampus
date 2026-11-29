// src/api/analytics.js
// Analytics API service functions used by Signal Atlas (Hotspots page).

import { api } from './client.js';

// Returns aggregated stats: total, resolution rate, category breakdown, location frequency, 7-day trend
export async function getAnalyticsSummary() {
  return api.get('/analytics/summary');
}

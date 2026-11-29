// src/api/campus.js
// Campus data API service functions used by Campus Atlas.

import { api } from './client.js';

// Returns campus facility records (buildings, zones, coordinates)
export async function getCampusFacilities() {
  return api.get('/campus/facilities');
}

// Returns campus zones
export async function getCampusZones() {
  return api.get('/campus/zones');
}

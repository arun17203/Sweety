import { apiRequest } from './client.js';

export function fetchReadings(date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiRequest(`/readings${query}`);
}

export function createReading(data) {
  return apiRequest('/readings', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateReading(id, data) {
  return apiRequest(`/readings/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteReading(id) {
  return apiRequest(`/readings/${id}`, {
    method: 'DELETE',
  });
}

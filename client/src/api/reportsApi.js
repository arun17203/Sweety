import { apiRequest } from './client.js';

export function fetchDailyReport(date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiRequest(`/reports/daily${query}`);
}

export function fetchMonthToDateReport(date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiRequest(`/reports/month-to-date${query}`);
}

export function fetchMonthlyReport(date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiRequest(`/reports/monthly${query}`);
}

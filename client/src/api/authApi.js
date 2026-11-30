import { apiRequest } from './client.js';

export function registerAccount(data) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function loginAccount(data) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function logoutAccount() {
  return apiRequest('/auth/logout', {
    method: 'POST',
  });
}

export function fetchCurrentUser() {
  return apiRequest('/auth/me');
}

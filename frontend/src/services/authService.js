import api from './api';

export async function loginAdmin({ identifier, password }) {
  const response = await api.post('/auth/login', { identifier, password });
  return response.data;
}

export async function logoutAdmin() {
  const response = await api.post('/auth/logout');
  return response.data;
}

export async function fetchCurrentAdmin() {
  const response = await api.get('/auth/me');
  return response.data;
}

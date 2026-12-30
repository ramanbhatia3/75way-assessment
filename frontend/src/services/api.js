import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

function getCookie(name) {
  const match = document.cookie.split(';').find((c) => c.trim().startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
    const csrf = getCookie('csrfToken');
    if (csrf) {
      config.headers['x-csrf-token'] = csrf;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers?.['retry-after'];
      if (!error.response.data?.error) {
        error.response.data = {
          error: retryAfter
            ? `Too many requests. Please try again in ${retryAfter}s.`
            : 'Too many requests. Please try again later.',
        };
      }
    }
    return Promise.reject(error);
  }
);

export function fetchCsrf() {
  return api.get('/auth/csrf');
}

export function signup(email, password) {
  return api.post('/auth/signup', { email, password });
}

export function login(email, password) {
  return api.post('/auth/login', { email, password });
}

export function logout() {
  return api.post('/auth/logout');
}

export function getMe() {
  return api.get('/auth/me');
}

export function getAvailability({ date, slot, partySize }) {
  return api.get('/availability', { params: { date, slot, partySize } });
}

export function createReservation(payload) {
  return api.post('/reservations', payload);
}

export function getFloor({ date, slot }) {
  return api.get('/floor', { params: { date, slot } });
}

export function arriveReservation(id) {
  return api.patch(`/reservations/${id}/arrive`);
}

export function clearReservation(id) {
  return api.patch(`/reservations/${id}/clear`);
}

export function getMyReservations() {
  return api.get('/reservations/mine');
}

export function cancelReservation(id) {
  return api.patch(`/reservations/${id}/cancel`);
}

export function createWalkIn(payload) {
  return api.post('/reservations/walk-in', payload);
}

export function searchReservations({ date, name }) {
  return api.get('/reservations/search', { params: { date, name } });
}

export function noShowReservation(id) {
  return api.patch(`/reservations/${id}/no-show`);
}

export function getTables() {
  return api.get('/tables');
}

export function createTable(payload) {
  return api.post('/tables', payload);
}

export function updateTable(id, payload) {
  return api.patch(`/tables/${id}`, payload);
}

export function getAuditLogs(params) {
  return api.get('/audit', { params });
}

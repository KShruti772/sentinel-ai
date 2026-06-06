import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const alertsAPI = {
  getAlerts: (limit = 100, zone, status, threatLevel, search, assignedTo) =>
    api.get('/alerts', {
      params: {
        limit,
        zone: zone || undefined,
        status: status || undefined,
        threat_level: threatLevel || undefined,
        search: search || undefined,
        assigned_to: assignedTo || undefined,
      },
    }),
  getAlertById: (id) => api.get(`/alerts/${id}`),
  getAlertsByLevel: (level) => api.get(`/alerts/level/${level}`),
  createAlert: (alert) => api.post('/alerts', alert),
  acceptAlert: (id) => api.post(`/alerts/${id}/accept`),
  ignoreAlert: (id) => api.post(`/alerts/${id}/ignore`),
  resolveAlert: (id) => api.patch(`/alerts/${id}/resolve`),
  updateStatus: (id, status) => api.post('/update-status', { id, status }),
  getStats: () => api.get('/stats'),
  getStatus: () => api.get('/status'),
  getLatestFrameAnalysis: () => api.get('/frame-analysis/latest'),
};

export const authAPI = {
  register: (user) => api.post('/register', user),
  login: (credentials) => api.post('/login', credentials),
  updateLocation: (userId, latitude, longitude) =>
    api.post('/update-location', { user_id: userId, lat: latitude, long: longitude }),
  getUsers: (role) => api.get('/users', { params: { role: role || undefined } }),
};

export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;

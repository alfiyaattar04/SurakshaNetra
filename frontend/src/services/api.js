import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Incidents API
export const getIncidents = (params) => api.get('/incidents/', { params });
export const getIncident = (id) => api.get(`/incidents/${id}`);
export const createIncident = (data) => api.post('/incidents/', data);
export const updateIncident = (id, data) => api.put(`/incidents/${id}`, data);
export const deleteIncident = (id) => api.delete(`/incidents/${id}`);
export const getIncidentStats = () => api.get('/incidents/stats');

// Platforms API
export const getPlatforms = () => api.get('/platforms/');
export const getPlatform = (id) => api.get(`/platforms/${id}`);
export const createPlatform = (data) => api.post('/platforms/', data);
export const updatePlatform = (id, data) => api.put(`/platforms/${id}`, data);
export const deletePlatform = (id) => api.delete(`/platforms/${id}`);
export const getPlatformStats = () => api.get('/platforms/stats');

// Analytics API
export const getDashboardData = (days = 30) => api.get('/analytics/dashboard', { params: { days } });
export const getTrends = () => api.get('/analytics/trends');
export const getSectorAnalysis = () => api.get('/analytics/sectors');
export const getAttackTypesAnalysis = () => api.get('/analytics/attack-types');

// Scrapers API
export const startScraping = (platformId = null) => api.post('/scrapers/start', { platform_id: platformId });
export const stopScraping = () => api.post('/scrapers/stop');
export const getScraperStatus = () => api.get('/scrapers/status');
export const getScraperLogs = (limit = 100) => api.get('/scrapers/logs', { params: { limit } });

// Security Scanner API
export const scanWebsite = (url) => api.post('/security/scan', { url });
export const quickSecurityCheck = (url) => api.post('/security/quick-check', { url });

export default api;

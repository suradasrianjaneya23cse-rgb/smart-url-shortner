import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.NEXT_PUBLIC_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('shortly_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('shortly_token');
      sessionStorage.removeItem('shortly_user');
    }
    return Promise.reject(error);
  }
);

export const getBackendRedirectUrl = (shortCode, password = '') =>
  `${API_URL}/${encodeURIComponent(shortCode)}${password ? `?password=${encodeURIComponent(password)}` : ''}`;

export const urlAPI = {
  validateShortURL: async (shortCode, password = '') =>
    (await apiClient.get(`/api/urls/validate/${encodeURIComponent(shortCode)}`, {
      params: password ? { password } : {},
    })).data,
  createShortURL: async (url, customAlias = null, expiresAt = null, password = null) =>
    (await apiClient.post('/api/urls/shorten', {
      url,
      customAlias: customAlias || null,
      expiresAt: expiresAt || null,
      password: password || null,
    })).data,
  getURLDetails: async (shortCode) =>
    (await apiClient.get(`/api/urls/${shortCode}`)).data,
  getURLStats: async (shortCode) =>
    (await apiClient.get(`/api/urls/${shortCode}/stats`)).data,
  getAllURLs: async (page = 0, size = 20, sort = 'createdAt,desc') =>
    (await apiClient.get('/api/urls', { params: { page, size, sort } })).data,
  deleteURL: async (shortCode) =>
    (await apiClient.delete(`/api/urls/${shortCode}`)).data,
  updateURL: async (shortCode, payload) =>
    (await apiClient.put(`/api/urls/${shortCode}`, payload)).data,
};

export const authAPI = {
  register: async (name, email, password) =>
    (await apiClient.post('/api/auth/register', { name, email, password })).data,
  login: async (email, password) =>
    (await apiClient.post('/api/auth/login', { email, password })).data,
  me: async () => (await apiClient.get('/api/auth/me')).data,
};

export default apiClient;

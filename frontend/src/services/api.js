import axios from 'axios';

const productionApiUrl = 'https://smartduty.onrender.com/api';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : productionApiUrl);
const trimmedApiUrl = configuredApiUrl.replace(/\/+$/, '');
const apiBaseUrl = /\/api$/i.test(trimmedApiUrl) ? trimmedApiUrl : `${trimmedApiUrl}/api`;

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('smartduty_token') || sessionStorage.getItem('smartduty_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong';
}

export default api;
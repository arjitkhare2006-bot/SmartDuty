import axios from 'axios';

const productionApiUrl = 'https://smartduty.onrender.com/api';

const apiBaseUrl = import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : productionApiUrl);

const api = axios.create({
  baseURL: apiBaseUrl.replace(/\/+$/, ''),
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('smartduty_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong';
}

export default api;
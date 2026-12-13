import axios from 'axios';

// Backend base URL; set VITE_API_URL in frontend/.env for other environments.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5003';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the stored JWT as a Bearer token on every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Extracts a user-friendly message from an axios error.
export const getErrorMessage = (error, fallback = 'Could not connect to the server') =>
  error?.response?.data?.message || fallback;

export default api;

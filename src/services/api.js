import axios from 'axios';

// Centralized Axios Client for ClinicOS
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.clinicos.internal/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor: attach JWT if available in future
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('clinicos_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: handle unified errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'Something went wrong',
      status: error.response?.status,
      data: error.response?.data,
    };
    return Promise.reject(customError);
  }
);

export default api;

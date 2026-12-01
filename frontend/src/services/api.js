import axios from 'axios';

let inMemoryCsrfToken = null;
let refreshPromise = null;

export const setCsrfToken = (token) => {
  inMemoryCsrfToken = token || null;
};

export const getCsrfToken = () => inMemoryCsrfToken;

export const clearCsrfToken = () => {
  inMemoryCsrfToken = null;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const AUTH_NO_REFRESH_PATHS = [
  '/auth/refresh',
  '/auth/login',
  '/auth/doctor/login',
  '/auth/doctor/register',
  '/auth/patient/login',
  '/auth/patient/register',
  '/auth/receptionist/login',
  '/auth/otp/send',
  '/auth/otp/verify',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/me',
];

// Request Interceptor: attach in-memory CSRF token on state-changing requests
api.interceptors.request.use(
  (config) => {
    const method = (config.method || 'get').toLowerCase();
    if (['post', 'put', 'patch', 'delete'].includes(method) && inMemoryCsrfToken) {
      config.headers['X-CSRF-Token'] = inMemoryCsrfToken;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: capture CSRF token and handle 401 via refresh-token rotation
api.interceptors.response.use(
  (response) => {
    const headerToken = response.headers?.['x-csrf-token'];
    const bodyToken = response.data?.data?.csrfToken;
    if (headerToken || bodyToken) {
      setCsrfToken(headerToken || bodyToken);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const shouldAttemptRefresh =
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !AUTH_NO_REFRESH_PATHS.some((path) => requestUrl.includes(path));

    if (shouldAttemptRefresh) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post('/auth/refresh')
            .finally(() => {
              refreshPromise = null;
            });
        }
        await refreshPromise;
        return api(originalRequest);
      } catch (refreshError) {
        clearCsrfToken();
        const formattedRefreshError = {
          message:
            refreshError?.message ||
            refreshError?.response?.data?.message ||
            'Session expired. Please sign in again.',
          status: refreshError?.status || refreshError?.response?.status || 401,
          data: refreshError?.data || refreshError?.response?.data,
        };
        return Promise.reject(formattedRefreshError);
      }
    }

    const customError = {
      message: error.response?.data?.message || error.message || 'Something went wrong',
      status,
      data: error.response?.data,
    };
    return Promise.reject(customError);
  }
);

export default api;

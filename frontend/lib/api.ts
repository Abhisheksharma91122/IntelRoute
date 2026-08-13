import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('intelroute_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to automatically handle 401 token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken =
          typeof window !== 'undefined' ? localStorage.getItem('intelroute_refresh_token') : null;

        if (refreshToken) {
          const { data } = await axios.post(
            `${API_URL}/auth/refresh`,
            { refreshToken },
            { withCredentials: true }
          );

          if (data.token) {
            localStorage.setItem('intelroute_token', data.token);
            if (data.refreshToken) {
              localStorage.setItem('intelroute_refresh_token', data.refreshToken);
            }

            originalRequest.headers.Authorization = `Bearer ${data.token}`;
            return api(originalRequest);
          }
        }
      } catch (_refreshError) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('intelroute_token');
          localStorage.removeItem('intelroute_refresh_token');
          localStorage.removeItem('intelroute_user');
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

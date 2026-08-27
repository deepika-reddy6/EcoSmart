import axios from 'axios';

// Get API Base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Axios AxiosInstance configured with automatic JWT header injection and response error handling
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer token if stored in localStorage
api.interceptors.request.use(
  (config) => {
    const userStr = localStorage.getItem('ecosmart_user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user && user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (err) {
        console.error('Failed to parse user session from localStorage', err);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catch global API errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'An unexpected error occurred',
      status: error.response?.status || 500,
    };

    // If 401 Unauthorized, clear stale session token
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('ecosmart_user');
    }

    return Promise.reject(customError);
  }
);

export default api;

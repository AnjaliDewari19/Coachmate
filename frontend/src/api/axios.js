import axios from 'axios';

const defaultBaseURL = import.meta.env.DEV
  ? '/api'
  : 'https://coachmate-backened.onrender.com/api';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultBaseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('coachmate_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('coachmate_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

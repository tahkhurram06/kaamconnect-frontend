import axios from 'axios';

const API = axios.create({
  // set VITE_API_URL at build time so a deployed build doesn't call localhost
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('kc_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// An expired/invalid token (401) or a blocked account (403) leaves every
// protected page stuck showing its generic error + Retry button forever,
// since nothing ever tells it to send the user back to login. Handling it
// here, once, covers every page instead of each one reimplementing it.
API.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const isBlocked = status === 403 && error.response?.data?.message?.includes('blocked');
    if ((status === 401 || isBlocked) && !window.location.pathname.startsWith('/login')) {
      sessionStorage.removeItem('kc_token');
      sessionStorage.setItem('kc_session_expired', '1');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default API;
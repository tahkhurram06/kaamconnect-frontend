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

export default API;
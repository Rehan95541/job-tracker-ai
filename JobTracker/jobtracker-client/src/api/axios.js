import axios from 'axios';

const API = axios.create({
  baseURL: 'https://localhost:7269/api',
});

// Har request mein JWT token automatically add ho
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
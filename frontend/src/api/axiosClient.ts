// src/api/axiosClient.ts
import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:3000', // URL của backend NestJS
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: Gắn token vào mỗi request gửi lên server
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;
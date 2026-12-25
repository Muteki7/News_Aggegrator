import axios from 'axios';

const TOKEN_KEY = 'token';

// Shared client for our own backend. The URL comes from client/.env.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
});

export const getToken = () => localStorage.getItem(TOKEN_KEY);

// Send the login token, if there is one, with every request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// The server explains what went wrong in "message"; use it when it's there.
export const errorMessage = (error, fallback) => error.response?.data?.message || fallback;

export default api;

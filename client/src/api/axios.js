import axios from "axios";

export const AUTH_TOKEN_KEY = "lumenia_auth_token";
export const AUTH_USER_KEY = "lumenia_auth_user";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

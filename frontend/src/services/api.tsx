import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Create axios instance for public API
export const publicApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Create axios instance for private API
export const privateApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Request interceptor for private API - adds auth token
privateApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for private API - handles token expiration
privateApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      const userType = localStorage.getItem("user_type");
      
      // Clear all storage
      localStorage.removeItem("token");
      localStorage.removeItem("user_id");
      localStorage.removeItem("authority_id");
      localStorage.removeItem("authority_name");
      localStorage.removeItem("admin_id");
      localStorage.removeItem("user_type");
      
      // Redirect based on user type
      if (userType === "superadmin") {
        window.location.href = "/superadmin/login";
      } else if (userType === "authority") {
        window.location.href = "/admin/login";
      } else {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Default export for backward compatibility
const api = privateApi;
export default api;

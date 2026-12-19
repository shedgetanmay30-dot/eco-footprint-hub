
import axios from "axios";

// ============================================
// API CONFIGURATION
// ============================================

const API = axios.create({
  baseURL: "https://eco-footprint-hub-2.onrender.com/api",
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 30000
});

// ============================================
// ATTACH JWT TOKEN TO EVERY REQUEST
// ============================================

API.interceptors.request.use(
  (config) => {
    let token = localStorage.getItem("token");

    if (token) {
      token = token.trim();

      // Avoid adding Bearer twice
      token = token.replace(/^Bearer\s+/i, "");

      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================
// HANDLE API RESPONSES
// ============================================

API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    console.error("API Error:", {
      status,
      message,
      url: error.config?.url
    });

    if (status === 401) {
      console.error(
        "Authentication failed. Your login token may be invalid or expired."
      );
    }

    return Promise.reject(error);
  }
);

// ============================================
// EXPORT API
// ============================================

export default API;

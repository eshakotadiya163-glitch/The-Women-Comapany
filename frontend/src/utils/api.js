import axios from 'axios';

// Rely on Vite proxy defined in vite.config.js for local development
// This ensures mobile testing on the same network works correctly.
const backendUrl = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: backendUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    try {
      const userInfoStr = localStorage.getItem('userInfo');
      const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;
      
      console.log("[API Interceptor] userInfo from localStorage:", userInfo ? "Exists" : "Null", "token:", userInfo?.token ? "Exists" : "Null");

      if (userInfo && userInfo.token) {
        // Safe assignment for Axios v1+
        if (config.headers && config.headers.set) {
          config.headers.set('Authorization', `Bearer ${userInfo.token}`);
        } else {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${userInfo.token}`;
        }
        console.log("[API Interceptor] Attached Authorization header");
      } else {
        console.warn("[API Interceptor] No JWT token found in localStorage");
      }
    } catch (err) {
      console.error("[API Interceptor] Error parsing userInfo:", err);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for unified error, timeout handling, and RETRIES
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const config = error.config;
    
    // Set a maximum of 3 retries
    config._retryCount = config._retryCount || 0;

    if (config._retryCount < 3 && (!error.response || error.response.status >= 500 || error.code === 'ECONNABORTED' || error.message.includes('Network Error'))) {
      config._retryCount += 1;
      // Exponential backoff: 1s, 2s, 4s...
      const backoffDelay = Math.pow(2, config._retryCount - 1) * 1000;
      console.warn(`[API] Connection failed. Retrying request (${config._retryCount}/3) in ${backoffDelay}ms...`);
      
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
      return api(config);
    }

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      error.message = 'Request timed out. The server is taking too long to respond.';
    } else if (error.message === 'Network Error' || error.message.includes('Network Error')) {
      error.message = 'Network Error: Cannot reach the backend. Please ensure the backend server (npm run dev) is running on port 5000.';
    }
    return Promise.reject(error);
  }
);

export default api;

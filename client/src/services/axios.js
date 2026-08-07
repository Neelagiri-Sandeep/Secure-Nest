import axios from "axios";

const api = axios.create({
  baseURL:
  import.meta.env.VITE_API_BASE_URL ||
  "https://secure-nest-ah3c.onrender.com/api",
    headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token =
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token");
        if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log("Axios Error:", error.response?.status, error.config?.url);
    if (error.response?.status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
    
      if (
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/register"
      ) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
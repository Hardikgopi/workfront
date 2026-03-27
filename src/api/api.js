import axios from "axios";
const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});
// https://workapi-1.onrender.com/api
// Attach token automatically before every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    const companyName = localStorage.getItem("company_name");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (companyName) {
      config.headers["X-Company-Name"] = companyName;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

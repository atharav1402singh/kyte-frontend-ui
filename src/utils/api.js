import axios from "axios";

// ⚠️ Replace with your live Railway backend URL
const API = axios.create({
  baseURL: "https://kyte-backend-production.up.railway.app",
});

// ✅ Automatically attach token for protected routes
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export default API;


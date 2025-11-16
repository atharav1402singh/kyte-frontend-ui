import axios from "axios";

// FINAL FIXED BASE URL
const API = axios.create({
  baseURL:
    process.env.NODE_ENV === "development"
      ? "http://localhost:5001"   // ❗ NO /api here
      : process.env.REACT_APP_API_BASE_URL ||
        "https://kyte-backend-production.up.railway.app",
});

// Attach token
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

// For dashboard connection test
export const testConnection = async () => {
  try {
    const res = await API.get("/api"); // backend route
    return res.data;
  } catch (err) {
    console.error("Backend test failed:", err.message);
    return { success: false, message: "Backend not reachable" };
  }
};

export default API;

import axios from "axios";

const API = axios.create({
  baseURL: "https://kyte-backend-production.up.railway.app",
});

// remove any token interceptors → dashboard must be PUBLIC
API.interceptors.request.use((config) => {
  return config; 
});

export default API;

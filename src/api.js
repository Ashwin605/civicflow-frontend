import axios from "axios";

// In dev: Vite proxy forwards /api → localhost:5000
// In prod: VITE_API_URL is set to your Render backend URL
const BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : "/api";

const api = axios.create({ baseURL: BASE });

export const getReports   = ()            => api.get("/reports");
export const createReport = (data)        => api.post("/reports", data);
export const updateStatus = (id, status)  => api.patch(`/reports/${id}/status`, { status });
export const getClusters  = ()            => api.get("/clusters");
export const getDashboard = ()            => api.get("/dashboard");

export default api;

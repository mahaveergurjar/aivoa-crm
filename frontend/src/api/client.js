import axios from "axios";

const BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 120000, // 120 seconds — agent can take 30-60s to call tools
});

// HCPs
export const getHCPs = () => api.get("/api/hcps/");
export const createHCP = (data) => api.post("/api/hcps/", data);
export const searchHCP = (name) => api.get(`/api/hcps/search/${name}`);
export const getHCPById = (id) => api.get(`/api/hcps/${id}`);

// Interactions
export const getInteractions = () => api.get("/api/interactions/");
export const getHCPInteractions = (hcpId) => api.get(`/api/interactions/hcp/${hcpId}`);
export const createInteraction = (data) => api.post("/api/interactions/", data);
export const updateInteraction = (id, data) => api.patch(`/api/interactions/${id}`, data);
export const deleteInteraction = (id) => api.delete(`/api/interactions/${id}`);

// Agent
export const chatWithAgent = (message, history = []) =>
  api.post("/api/agent/chat", { message, history });

export default api;


import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  timeout: 60000,
});

export const getSystemHealth = async () => {
  const response = await api.get("/api/health");
  return response.data;
};

export const scanURL = async (url) => {
  const response = await api.post("/api/scan/url", { url });
  return response.data;
};

export const scanMessage = async (message) => {
  const response = await api.post("/api/scan/message", { message });
  return response.data;
};

export const sendAssistantMessage = async (message, history = []) => {
  const response = await api.post("/api/assistant/chat", {
    message,
    history,
  });

  return response.data;
};

export default api;

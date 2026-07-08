import axios from "axios";
import { useAuthStore } from "@/features/auth/store/authStore";

export const chatbotClient = axios.create({
  baseURL: "/proxy/chatbot",
  headers: { "Content-Type": "application/json" },
});

chatbotClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().authToken;
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

chatbotClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const req = error.config as any;
    if (req && error.response?.status === 401 && !req._retry) {
      req._retry = true;
      useAuthStore.getState().clearTokens();
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);

export const askChatbot = async (question: string, history: any[] = []) => {
  const response = await chatbotClient.post("/api/v1/chatbot/ask", {
    question,
    history,
    frontend_routes: [
      { name: "Dashboard Utama", path: "/admin/dashboard" },
      { name: "Pasien", path: "/admin/Pasien" },
      { name: "Transaksi", path: "/admin/Transaksi" },
      { name: "Laporan", path: "/admin/Laporan" },
      { name: "Pengaturan", path: "/admin/settings" }
    ]
  });
  return response.data;
};

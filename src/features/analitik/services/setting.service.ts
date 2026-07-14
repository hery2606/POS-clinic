import { aiClient, posClient, chatbotClient } from "@/api";
import { logActivity } from "@/features/analitik/utils/activityLogger";
import AuthService from "@/features/auth/service/auth.service";
import { 
  type ActivityLogResponse, 
  type SessionResponse, 
  type RevokeSessionResponse,
  type CreateUserRequest,
  type CreateUserResponse,
  type CreateActivityLogRequest,
  type CreateActivityLogResponse
} from "../types/setting.types";

export const settingService = {
  /**
   * Mengambil data log aktivitas admin (Dibatasi 100 data terbaru agar performa tetap cepat)
   */
  getActivityLogs: async (limit: number = 100): Promise<ActivityLogResponse> => {
    const response = await aiClient.get<ActivityLogResponse>(`/api/v1/settings/activity-logs?limit=${limit}&page=1`);
    return response.data;
  },

  /**
   * Mengambil sesi login aktif dan pelacakan IP
   */
  getSessions: async (): Promise<SessionResponse> => {
    const user = AuthService.getUser();
    const userId = user?.id || "";
    const response = await aiClient.get<SessionResponse>(`/api/v1/settings/sessions?user_id=${userId}`);
    return response.data;
  },

  /**
   * Mencatat sesi login baru ke database
   */
  recordSession: async (payload: { user_id: string }): Promise<any> => {
    const response = await aiClient.post(`/api/v1/settings/sessions`, payload);
    return response.data;
  },

  /**
   * Menghentikan paksa sesi login tertentu (force logout)
   */
  revokeSession: async (idSesi: string): Promise<RevokeSessionResponse> => {
    const response = await aiClient.post<RevokeSessionResponse>(`/api/v1/settings/sessions/${idSesi}/revoke`);
    logActivity({
      action: 'CHANGE_SETTINGS',
      module: 'AUTH',
      target_name: 'Session',
      target_id: idSesi,
      detail: `Mencabut sesi ${idSesi}`
    });
    return response.data;
  },

  /**
   * Mengirim sinyal heartbeat agar sesi tetap aktif
   */
  heartbeatSession: async (idSesi: string): Promise<any> => {
    const response = await aiClient.patch(`/api/v1/settings/sessions/${idSesi}/heartbeat`);
    return response.data;
  },

  // ==========================================
  // MANAJEMEN USER (CRUD)
  // ==========================================

  getUsers: async () => {
    const response = await posClient.get("/api/settings/users");
    return response.data;
  },

  /**
   * Menambahkan user baru dengan role tertentu
   */
  createUser: async (payload: CreateUserRequest): Promise<CreateUserResponse> => {
    const response = await posClient.post<CreateUserResponse>("/api/settings/users", payload);
    return response.data;
  },

  updateUser: async (userId: string, payload: any) => {
    const response = await posClient.put(`/api/settings/users/${userId}`, payload);
    return response.data;
  },

  deleteUser: async (userId: string) => {
    const response = await posClient.delete(`/api/settings/users/${userId}`);
    return response.data;
  },

  /**
   * Catat Log Aktivitas Baru
   */
  createActivityLog: async (payload: CreateActivityLogRequest): Promise<CreateActivityLogResponse> => {
    try {
      const response = await aiClient.post<CreateActivityLogResponse>("/api/v1/settings/activity-logs", payload);
      return response.data;
    } catch (error) {
      console.error("Gagal catat log:", error);
      throw error;
    }
  },

  createBackup: async () => {
    const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const fileName = `Backup_Klinik_${dateStr}.zip`;
    // Menggunakan query parameters karena backend sepertinya tidak membaca JSON body
    const response = await aiClient.post(`/api/v1/settings/backup/create?file_name=${fileName}&backup_type=Manual&file_size=0%20MB`);
    return response.data;
  },

  getBackupSummary: async () => {
    const response = await aiClient.get('/api/v1/settings/backup/summary');
    return response.data;
  }
};

import { create } from 'zustand';
import { settingService } from '@/features/analitik/services/setting.service';

export type UserItem = { 
  id: string; 
  name: string; 
  email: string; 
  role: string; 
  status: string; 
  createdAt: string; 
};

interface UserStore {
  users: UserItem[];
  isLoaded: boolean;
  isLoading: boolean;
  fetchUsers: () => Promise<void>;
  addUser: (user: UserItem) => void;
  updateUser: (id: string, payload: Partial<UserItem>) => void;
  deleteUser: (id: string) => void;
  forceRefresh: () => Promise<void>;
}

export const useUserStore = create<UserStore>((set, get) => ({
  users: [],
  isLoaded: false,
  isLoading: false,
  
  fetchUsers: async () => {
    if (get().isLoaded || get().isLoading) return;
    set({ isLoading: true });
    try {
      console.log("[UserStore] Mulai fetchUsers...");
      const data = await settingService.getUsers();
      console.log("[UserStore] Data dari service:", data);
      const rawUsers = Array.isArray(data) ? data : data.data || [];
      const mappedUsers = rawUsers.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.isActive ? 'AKTIF' : 'NONAKTIF',
        createdAt: u.createdAt || new Date().toISOString()
      }));
      console.log("[UserStore] Data berhasil di-map:", mappedUsers);
      set({ users: mappedUsers, isLoaded: true });
    } catch (error) {
      console.error("[UserStore] Gagal memuat pengguna:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  forceRefresh: async () => {
    set({ isLoaded: false });
    await get().fetchUsers();
  },

  addUser: (user) => set((state) => ({ users: [user, ...state.users] })),
  
  updateUser: (id, payload) => set((state) => ({
    users: state.users.map(u => u.id === id ? { ...u, ...payload } : u)
  })),

  deleteUser: (id) => set((state) => ({
    users: state.users.filter(u => u.id !== id)
  }))
}));

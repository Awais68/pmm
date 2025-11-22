import { create } from 'zustand';

interface AppState {
    isOnline: boolean;
    isSyncing: boolean;
    setOnline: (online: boolean) => void;
    setSyncing: (syncing: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
    isOnline: typeof window !== 'undefined' ? navigator.onLine : true,
    isSyncing: false,
    setOnline: (online) => set({ isOnline: online }),
    setSyncing: (syncing) => set({ isSyncing: syncing }),
}));

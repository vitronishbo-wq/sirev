import { create } from 'zustand';
import { clearProtectedClinicalCache } from '../offline/protectedStorage';

interface OfflineState {
  isOnline: boolean;
  clinicalCacheOptIn: boolean;
  pendingClinicalQueueCount: number;
  lastSyncedAt: string;
  setOnline: (online: boolean) => void;
  setClinicalCacheOptIn: (authorized: boolean) => Promise<void>;
  markSynced: () => void;
}

export const useOfflineStore = create<OfflineState>((set) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  clinicalCacheOptIn: false, // Explicit opt-in required by P0 Security
  pendingClinicalQueueCount: 0,
  lastSyncedAt: '14:37',

  setOnline: (online) => set({ isOnline: online }),

  setClinicalCacheOptIn: async (authorized) => {
    if (!authorized) {
      await clearProtectedClinicalCache();
    }
    set({ clinicalCacheOptIn: authorized });
  },

  markSynced: () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    set({ lastSyncedAt: `${hh}:${mm}`, pendingClinicalQueueCount: 0 });
  },
}));

import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

interface UIState {
  theme: ThemeMode;
  isMobileDrawerOpen: boolean;
  isCommandPaletteOpen: boolean;
  isAdminLoginOpen: boolean;
  searchQuery: string;
  toggleTheme: () => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setAdminLoginOpen: (open: boolean) => void;
  setSearchQuery: (q: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'dark',
  isMobileDrawerOpen: false,
  isCommandPaletteOpen: false,
  isAdminLoginOpen: false,
  searchQuery: '',
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return { theme: next };
    }),
  setMobileDrawerOpen: (open) => set({ isMobileDrawerOpen: open }),
  setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
  setAdminLoginOpen: (open) => set({ isAdminLoginOpen: open }),
  setSearchQuery: (q) => set({ searchQuery: q }),
}));

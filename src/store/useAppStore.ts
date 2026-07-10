import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  collapsed: boolean;
  openKeys: string[];
  main: string;
  sub: string;
  toggleCollapsed: () => void;
  setOpenKeys: (keys: string[]) => void;
  toggleOpenKey: (key: string) => void;
  navigateTo: (main: string, sub?: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      collapsed: false,
      openKeys: [],
      main: 'dashboard',
      sub: '',

      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),

      setOpenKeys: (keys) => set({ openKeys: keys }),

      toggleOpenKey: (key) => {
        const current = get().openKeys;
        if (current.includes(key)) {
          set({ openKeys: current.filter((k) => k !== key) });
        } else {
          set({ openKeys: [...current, key] });
        }
      },

      navigateTo: (main, sub) => {
        const state = get();
        const newOpenKeys = state.openKeys.includes(main)
          ? state.openKeys
          : [...state.openKeys, main];
        set({ main, sub: sub || '', openKeys: newOpenKeys });
      },
    }),
    {
      name: 'app-state',
      partialize: (state) => ({
        collapsed: state.collapsed,
        openKeys: state.openKeys,
        main: state.main,
        sub: state.sub,
      }),
    }
  )
);

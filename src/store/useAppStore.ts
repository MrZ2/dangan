import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CurrentUser {
  username: string;
  realName: string;
  role: string;
  roleCode: string;
  permissions: string[];
}

interface AppState {
  collapsed: boolean;
  openKeys: string[];
  main: string;
  sub: string;
  currentUser: CurrentUser;
  toggleCollapsed: () => void;
  setOpenKeys: (keys: string[]) => void;
  toggleOpenKey: (key: string) => void;
  navigateTo: (main: string, sub?: string) => void;
  switchUser: (user: CurrentUser) => void;
}

const DEFAULT_ADMIN: CurrentUser = {
  username: 'admin',
  realName: '\u7ba1\u7406\u5458',
  role: '\u7cfb\u7edf\u7ba1\u7406\u5458',
  roleCode: 'ROLE_ADMIN',
  permissions: ['*'],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      collapsed: false,
      openKeys: [],
      main: 'dashboard',
      sub: '',
      currentUser: DEFAULT_ADMIN,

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

      switchUser: (user) => set({ currentUser: user }),
    }),
    {
      name: 'app-state',
      partialize: (state) => ({
        collapsed: state.collapsed,
        openKeys: state.openKeys,
        main: state.main,
        sub: state.sub,
        currentUser: state.currentUser,
      }),
    }
  )
);

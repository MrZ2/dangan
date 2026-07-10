import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { OperationLog } from '@/types/common';
import { MOCK_LOGS } from '@/mock/data/logs';

interface LogState {
  logs: OperationLog[];
  addLog: (log: OperationLog) => void;
  resetToMock: () => void;
}

export const useLogStore = create<LogState>()(
  persist(
    (set) => ({
      logs: [...MOCK_LOGS],
      addLog: (log) => set((s) => ({ logs: [log, ...s.logs] })),
      resetToMock: () => set({ logs: [...MOCK_LOGS] }),
    }),
    { name: 'log-data' }
  )
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ArchiveLedger, BuildDoc, PreArchive, CaseFile, BorrowApply, ReceiveArchive } from '@/types/archive';
import { logAction } from '@/store/useLogStore';
import { LEDGER as INIT_LEDGER, BUILD_DOCS as INIT_BUILD_DOCS, PRE_ARCHIVE as INIT_PRE_ARCHIVE, CASE_FILES as INIT_CASE_FILES, BORROW_APPLY as INIT_BORROW_APPLY, RECEIVE_ARCHIVES as INIT_RECEIVE_ARCHIVES } from '@/mock/data/ledger';

interface ArchiveState {
  ledger: ArchiveLedger[];
  buildDocs: BuildDoc[];
  preArchive: PreArchive[];
  caseFiles: CaseFile[];
  borrowApply: BorrowApply[];
  receiveArchives: ReceiveArchive[];
  nextSn: number;
  nextJd: number;
  nextAj: number;
  nextJs: number;
  nextJy: number;
  nextPa: number;

  // Temp state for cross-page data transfer (not persisted)
  temporaryPreArchive: PreArchive | null;
  setTemporaryPreArchive: (item: PreArchive | null) => void;

  // Ledger CRUD
  addLedgerItem: (item: ArchiveLedger) => void;
  updateLedgerItem: (sn: string, item: Partial<ArchiveLedger>) => void;
  deleteLedgerItem: (sn: string) => void;
  getNextSn: () => string;
  getNextCode: () => string;

  // Build Docs
  addBuildDoc: (item: BuildDoc) => void;
  updateBuildDoc: (id: string, item: Partial<BuildDoc>) => void;
  deleteBuildDoc: (id: string) => void;

  // Pre-archive
  addPreArchive: (item: PreArchive) => void;
  updatePreArchive: (sn: string, item: Partial<PreArchive>) => void;
  deletePreArchive: (sn: string) => void;

  // Case files
  addCaseFile: (item: CaseFile) => void;
  updateCaseFile: (sn: string, item: Partial<CaseFile>) => void;
  deleteCaseFile: (sn: string) => void;

  // Borrow apply
  addBorrowApply: (item: BorrowApply) => void;
  updateBorrowApply: (sn: string, item: Partial<BorrowApply>) => void;
  deleteBorrowApply: (sn: string) => void;

  // Receive archives
  addReceiveArchive: (item: ReceiveArchive) => void;
  updateReceiveArchive: (sn: string, item: Partial<ReceiveArchive>) => void;
  deleteReceiveArchive: (sn: string) => void;

  // Reset
  resetToMock: () => void;
}

function getInitialState() {
  return {
    ledger: [...INIT_LEDGER],
    buildDocs: [...INIT_BUILD_DOCS],
    preArchive: [...INIT_PRE_ARCHIVE],
    caseFiles: [...INIT_CASE_FILES],
    borrowApply: [...INIT_BORROW_APPLY],
    receiveArchives: [...INIT_RECEIVE_ARCHIVES],
    nextSn: 7,
    nextJd: 6,
    nextAj: 6,
    nextJs: 6,
    nextJy: 8,
    nextPa: 7,
    temporaryPreArchive: null,
  };
}

export const useArchiveStore = create<ArchiveState>()(
  persist(
    (set, get) => ({
      ...getInitialState(),

      addLedgerItem: (item) => {
        set((s) => ({
          ledger: [item, ...s.ledger],
          nextSn: s.nextSn + 1,
        }));
        logAction('档案管理', '新增', item.sn, '新增档案：' + item.title);
      },
      updateLedgerItem: (sn, updates) => {
        set((s) => ({
          ledger: s.ledger.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        }));
        logAction('档案管理', '编辑', sn, '编辑档案信息');
      },
      deleteLedgerItem: (sn) => {
        const item = get().ledger.find(i => i.sn === sn);
        set((s) => ({ ledger: s.ledger.filter((item) => item.sn !== sn) }));
        if (item) logAction('档案管理', '删除', sn, '删除档案：' + item.title);
      },
      getNextSn: () => {
        const n = get().nextSn;
        return 'LS-2025-' + String(n).padStart(4, '0');
      },
      getNextCode: () => {
        const n = get().nextSn;
        return 'DA-2025-' + String(n).padStart(3, '0');
      },

      setTemporaryPreArchive: (item) => set({ temporaryPreArchive: item }),

      addBuildDoc: (item) => {
        set((s) => ({ buildDocs: [item, ...s.buildDocs], nextJd: s.nextJd + 1 }));
      },
      updateBuildDoc: (id, updates) => {
        set((s) => ({
          buildDocs: s.buildDocs.map((item) => (item.id === id ? { ...item, ...updates } : item)),
        }));
      },
      deleteBuildDoc: (id) => {
        set((s) => ({ buildDocs: s.buildDocs.filter((item) => item.id !== id) }));
      },

      addPreArchive: (item) => {
        set((s) => ({ preArchive: [item, ...s.preArchive], nextPa: s.nextPa + 1 }));
      },
      updatePreArchive: (sn, updates) => {
        set((s) => ({
          preArchive: s.preArchive.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        }));
      },
      deletePreArchive: (sn) => {
        set((s) => ({ preArchive: s.preArchive.filter((item) => item.sn !== sn) }));
      },

      addCaseFile: (item) => {
        set((s) => ({ caseFiles: [item, ...s.caseFiles], nextAj: s.nextAj + 1 }));
      },
      updateCaseFile: (sn, updates) => {
        set((s) => ({
          caseFiles: s.caseFiles.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        }));
      },
      deleteCaseFile: (sn) => {
        set((s) => ({ caseFiles: s.caseFiles.filter((item) => item.sn !== sn) }));
      },

      addBorrowApply: (item) => {
        set((s) => ({ borrowApply: [item, ...s.borrowApply], nextJy: s.nextJy + 1 }));
      },
      updateBorrowApply: (sn, updates) => {
        set((s) => ({
          borrowApply: s.borrowApply.map((item) => (item.sn === sn ? { ...item, ...updates } : item)),
        }));
      },
      deleteBorrowApply: (sn) => {
        set((s) => ({ borrowApply: s.borrowApply.filter((item) => item.sn !== sn) }));
      },

      addReceiveArchive: (item) => {
        set((s) => ({ receiveArchives: [item, ...s.receiveArchives], nextJs: s.nextJs + 1 }));
      },
      updateReceiveArchive: (sn, updates) => {
        set((s) => ({
          receiveArchives: s.receiveArchives.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        }));
      },
      deleteReceiveArchive: (sn) => {
        set((s) => ({ receiveArchives: s.receiveArchives.filter((item) => item.sn !== sn) }));
      },

      resetToMock: () => set({ ...getInitialState() }),
    }),
    {
      name: 'archive-data',
      version: 2,
      partialize: (state) => {
        const { temporaryPreArchive, setTemporaryPreArchive, ...rest } = state;
        return rest;
      },
      merge: (persistedState, currentState) => {
        if (!persistedState) return currentState;
        const p = persistedState as any;
        return {
          ...currentState,
          ...p,
          ledger: p.ledger ?? currentState.ledger,
          buildDocs: p.buildDocs ?? currentState.buildDocs,
          preArchive: p.preArchive ?? currentState.preArchive,
          caseFiles: p.caseFiles ?? currentState.caseFiles,
          borrowApply: p.borrowApply ?? currentState.borrowApply,
          receiveArchives: p.receiveArchives ?? currentState.receiveArchives,
          nextSn: p.nextSn ?? currentState.nextSn,
          nextJd: p.nextJd ?? currentState.nextJd,
          nextAj: p.nextAj ?? currentState.nextAj,
          nextJs: p.nextJs ?? currentState.nextJs,
          nextJy: p.nextJy ?? currentState.nextJy,
          nextPa: p.nextPa ?? currentState.nextPa,
        };
      },
    }
  )
);

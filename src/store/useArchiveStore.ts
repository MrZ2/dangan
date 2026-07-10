import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ArchiveLedger, BuildDoc, PreArchive, CaseFile, BorrowApply, ReceiveArchive } from '@/types/archive';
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
      },
      updateLedgerItem: (sn, updates) => {
        set((s) => ({
          ledger: s.ledger.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        }));
      },
      deleteLedgerItem: (sn) => {
        set((s) => ({ ledger: s.ledger.filter((item) => item.sn !== sn) }));
      },
      getNextSn: () => {
        const n = get().nextSn;
        return 'LS-2025-' + String(n).padStart(4, '0');
      },
      getNextCode: () => {
        const n = get().nextSn;
        return 'DA-2025-' + String(n).padStart(3, '0');
      },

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
        set((s) => ({ preArchive: [item, ...s.preArchive] }));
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
        set((s) => ({ borrowApply: [item, ...s.borrowApply] }));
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
    }
  )
);

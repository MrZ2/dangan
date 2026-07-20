import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Warehouse, ArchiveBox, InboundOrder, OutboundOrder, ShelvingOrder, UnshelvingOrder, CompactShelf, TempHumidity, AccessLog } from '@/types/warehouse';
import { WAREHOUSES, ARCHIVE_BOXES, INBOUND_ORDERS, OUTBOUND_ORDERS, SHELVING_ORDERS, UNSHELVING_ORDERS, COMPACT_SHELVES, TEMP_HUMIDITY, ACCESS_LOGS } from '@/mock/data/warehouse';

interface WarehouseState {
  warehouses: Warehouse[];
  archiveBoxes: ArchiveBox[];
  inboundOrders: InboundOrder[];
  outboundOrders: OutboundOrder[];
  shelvingOrders: ShelvingOrder[];
  unshelvingOrders: UnshelvingOrder[];
  compactShelves: CompactShelf[];
  tempHumidity: TempHumidity[];
  accessLogs: AccessLog[];
  nextRk: number;
  nextCk: number;
  nextSj: number;
  nextXj: number;
  nextWh: number;
  nextDh: number;

  // Generic CRUD helpers
  updateItem: <T>(arr: T[], index: number, updates: Partial<T>) => T[];
  deleteItem: <T>(arr: T[], index: number) => T[];

  // Warehouse CRUD
  addWarehouse: (item: Warehouse) => void;
  updateWarehouse: (index: number, updates: Partial<Warehouse>) => void;
  deleteWarehouse: (index: number) => void;

  // Archive Box CRUD
  addArchiveBox: (item: ArchiveBox) => void;
  updateArchiveBox: (index: number, updates: Partial<ArchiveBox>) => void;
  deleteArchiveBox: (index: number) => void;

  // Inbound CRUD
  addInboundOrder: (item: InboundOrder) => void;
  updateInboundOrder: (index: number, updates: Partial<InboundOrder>) => void;
  deleteInboundOrder: (index: number) => void;

  // Outbound CRUD
  addOutboundOrder: (item: OutboundOrder) => void;
  updateOutboundOrder: (index: number, updates: Partial<OutboundOrder>) => void;
  deleteOutboundOrder: (index: number) => void;

  // Shelving CRUD
  addShelvingOrder: (item: ShelvingOrder) => void;
  updateShelvingOrder: (index: number, updates: Partial<ShelvingOrder>) => void;
  deleteShelvingOrder: (index: number) => void;

  // Unshelving CRUD
  addUnshelvingOrder: (item: UnshelvingOrder) => void;
  updateUnshelvingOrder: (index: number, updates: Partial<UnshelvingOrder>) => void;
  deleteUnshelvingOrder: (index: number) => void;

  // Compact Shelves CRUD
  addCompactShelf: (item: CompactShelf) => void;
  updateCompactShelf: (index: number, updates: Partial<CompactShelf>) => void;
  deleteCompactShelf: (index: number) => void;

  // Temp/Humidity CRUD
  addTempHumidity: (item: TempHumidity) => void;
  updateTempHumidity: (index: number, updates: Partial<TempHumidity>) => void;
  deleteTempHumidity: (index: number) => void;

  // Access Log CRUD
  addAccessLog: (item: AccessLog) => void;
  updateAccessLog: (index: number, updates: Partial<AccessLog>) => void;
  deleteAccessLog: (index: number) => void;

  resetToMock: () => void;
}

function getInitialState() {
  return {
    warehouses: [...WAREHOUSES],
    archiveBoxes: [...ARCHIVE_BOXES],
    inboundOrders: [...INBOUND_ORDERS],
    outboundOrders: [...OUTBOUND_ORDERS],
    shelvingOrders: [...SHELVING_ORDERS],
    unshelvingOrders: [...UNSHELVING_ORDERS],
    compactShelves: [...COMPACT_SHELVES],
    tempHumidity: [...TEMP_HUMIDITY],
    accessLogs: [...ACCESS_LOGS],
    nextRk: 4,
    nextCk: 3,
    nextSj: 3,
    nextXj: 3,
    nextWh: 4,
    nextDh: 4,
  };
}

export const useWarehouseStore = create<WarehouseState>()(
  persist(
    (set) => ({
      ...getInitialState(),

      updateItem: (arr, index, updates) => {
        const newArr = [...arr];
        newArr[index] = { ...newArr[index], ...updates };
        return newArr;
      },
      deleteItem: (arr, index) => {
        return arr.filter((_, i) => i !== index);
      },

      addWarehouse: (item) => set((s) => ({ warehouses: [item, ...s.warehouses], nextWh: s.nextWh + 1 })),
      updateWarehouse: (index, updates) =>
        set((s) => ({ warehouses: s.updateItem(s.warehouses, index, { ...updates, updateTime: new Date().toLocaleString('zh-CN') }) })),
      deleteWarehouse: (index) =>
        set((s) => ({ warehouses: s.deleteItem(s.warehouses, index) })),

      addArchiveBox: (item) => set((s) => ({ archiveBoxes: [item, ...s.archiveBoxes], nextDh: s.nextDh + 1 })),
      updateArchiveBox: (index, updates) =>
        set((s) => ({ archiveBoxes: s.updateItem(s.archiveBoxes, index, { ...updates, updateTime: new Date().toLocaleString('zh-CN') }) })),
      deleteArchiveBox: (index) =>
        set((s) => ({ archiveBoxes: s.deleteItem(s.archiveBoxes, index) })),

      addInboundOrder: (item) => set((s) => ({ inboundOrders: [item, ...s.inboundOrders], nextRk: s.nextRk + 1 })),
      updateInboundOrder: (index, updates) =>
        set((s) => ({ inboundOrders: s.updateItem(s.inboundOrders, index, updates) })),
      deleteInboundOrder: (index) =>
        set((s) => ({ inboundOrders: s.deleteItem(s.inboundOrders, index) })),

      addOutboundOrder: (item) => set((s) => ({ outboundOrders: [item, ...s.outboundOrders], nextCk: s.nextCk + 1 })),
      updateOutboundOrder: (index, updates) =>
        set((s) => ({ outboundOrders: s.updateItem(s.outboundOrders, index, updates) })),
      deleteOutboundOrder: (index) =>
        set((s) => ({ outboundOrders: s.deleteItem(s.outboundOrders, index) })),

      addShelvingOrder: (item) => set((s) => ({ shelvingOrders: [item, ...s.shelvingOrders], nextSj: s.nextSj + 1 })),
      updateShelvingOrder: (index, updates) =>
        set((s) => ({ shelvingOrders: s.updateItem(s.shelvingOrders, index, updates) })),
      deleteShelvingOrder: (index) =>
        set((s) => ({ shelvingOrders: s.deleteItem(s.shelvingOrders, index) })),

      addUnshelvingOrder: (item) => set((s) => ({ unshelvingOrders: [item, ...s.unshelvingOrders], nextXj: s.nextXj + 1 })),
      updateUnshelvingOrder: (index, updates) =>
        set((s) => ({ unshelvingOrders: s.updateItem(s.unshelvingOrders, index, updates) })),
      deleteUnshelvingOrder: (index) =>
        set((s) => ({ unshelvingOrders: s.deleteItem(s.unshelvingOrders, index) })),

      addCompactShelf: (item) => set((s) => ({ compactShelves: [item, ...s.compactShelves] })),
      updateCompactShelf: (index, updates) =>
        set((s) => ({ compactShelves: s.updateItem(s.compactShelves, index, updates) })),
      deleteCompactShelf: (index) =>
        set((s) => ({ compactShelves: s.deleteItem(s.compactShelves, index) })),

      addTempHumidity: (item) => set((s) => ({ tempHumidity: [item, ...s.tempHumidity] })),
      updateTempHumidity: (index, updates) =>
        set((s) => ({ tempHumidity: s.updateItem(s.tempHumidity, index, updates) })),
      deleteTempHumidity: (index) =>
        set((s) => ({ tempHumidity: s.deleteItem(s.tempHumidity, index) })),

      addAccessLog: (item) => set((s) => ({ accessLogs: [item, ...s.accessLogs] })),
      updateAccessLog: (index, updates) =>
        set((s) => ({ accessLogs: s.updateItem(s.accessLogs, index, updates) })),
      deleteAccessLog: (index) =>
        set((s) => ({ accessLogs: s.deleteItem(s.accessLogs, index) })),

      resetToMock: () => set({ ...getInitialState() }),
    }),
    {
      name: 'warehouse-data',
      version: 3,
      merge: (persistedState, currentState) => {
        if (!persistedState) return currentState;
        const p = persistedState as any;
        return {
          ...currentState,
          ...p,
          warehouses: p.warehouses ?? currentState.warehouses,
          archiveBoxes: p.archiveBoxes ?? currentState.archiveBoxes,
          inboundOrders: p.inboundOrders ?? currentState.inboundOrders,
          outboundOrders: p.outboundOrders ?? currentState.outboundOrders,
          shelvingOrders: p.shelvingOrders ?? currentState.shelvingOrders,
          unshelvingOrders: p.unshelvingOrders ?? currentState.unshelvingOrders,
          compactShelves: p.compactShelves ?? currentState.compactShelves,
          tempHumidity: p.tempHumidity ?? currentState.tempHumidity,
          accessLogs: p.accessLogs ?? currentState.accessLogs,
          nextRk: p.nextRk ?? currentState.nextRk,
          nextCk: p.nextCk ?? currentState.nextCk,
          nextSj: p.nextSj ?? currentState.nextSj,
          nextXj: p.nextXj ?? currentState.nextXj,
          nextWh: p.nextWh ?? currentState.nextWh,
          nextDh: p.nextDh ?? currentState.nextDh,
        };
      },
    }
  )
);

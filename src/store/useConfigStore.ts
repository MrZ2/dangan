import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Fonds, SecLevel, Category, Company, Department, User, Role } from '@/types/config';
import { FONDS_DATA, SEC_LEVELS, CATEGORIES, MOCK_COMPANIES, MOCK_DEPTS, MOCK_USERS, MOCK_ROLES } from '@/mock/data/config';

interface ConfigState {
  fonds: Fonds[];
  secLevels: SecLevel[];
  categories: Category[];
  companies: Company[];
  departments: Department[];
  users: User[];
  roles: Role[];

  // Fonds CRUD
  addFonds: (item: Fonds) => void;
  updateFonds: (sn: string, updates: Partial<Fonds>) => void;
  deleteFonds: (sn: string) => void;

  // SecLevels CRUD
  addSecLevel: (item: SecLevel) => void;
  updateSecLevel: (sn: string, updates: Partial<SecLevel>) => void;
  deleteSecLevel: (sn: string) => void;

  // Categories CRUD
  addCategory: (item: Category) => void;
  updateCategory: (sn: string, updates: Partial<Category>) => void;
  deleteCategory: (sn: string) => void;

  // Companies CRUD
  addCompany: (item: Company) => void;
  updateCompany: (sn: string, updates: Partial<Company>) => void;
  deleteCompany: (sn: string) => void;

  // Departments CRUD
  addDepartment: (item: Department) => void;
  updateDepartment: (sn: string, updates: Partial<Department>) => void;
  deleteDepartment: (sn: string) => void;

  // Users CRUD
  addUser: (item: User) => void;
  updateUser: (sn: string, updates: Partial<User>) => void;
  deleteUser: (sn: string) => void;

  // Roles CRUD
  addRole: (item: Role) => void;
  updateRole: (sn: string, updates: Partial<Role>) => void;
  deleteRole: (sn: string) => void;

  resetToMock: () => void;
}

function getInitialState() {
  return {
    fonds: [...FONDS_DATA],
    secLevels: [...SEC_LEVELS],
    categories: [...CATEGORIES],
    companies: [...MOCK_COMPANIES],
    departments: [...MOCK_DEPTS],
    users: [...MOCK_USERS],
    roles: [...MOCK_ROLES],
  };
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      ...getInitialState(),

      addFonds: (item) => set((s) => ({ fonds: [item, ...s.fonds] })),
      updateFonds: (sn, updates) =>
        set((s) => ({
          fonds: s.fonds.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        })),
      deleteFonds: (sn) => set((s) => ({ fonds: s.fonds.filter((item) => item.sn !== sn) })),

      addSecLevel: (item) => set((s) => ({ secLevels: [item, ...s.secLevels] })),
      updateSecLevel: (sn, updates) =>
        set((s) => ({
          secLevels: s.secLevels.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        })),
      deleteSecLevel: (sn) => set((s) => ({ secLevels: s.secLevels.filter((item) => item.sn !== sn) })),

      addCategory: (item) => set((s) => ({ categories: [item, ...s.categories] })),
      updateCategory: (sn, updates) =>
        set((s) => ({
          categories: s.categories.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        })),
      deleteCategory: (sn) => set((s) => ({ categories: s.categories.filter((item) => item.sn !== sn) })),

      addCompany: (item) => set((s) => ({ companies: [item, ...s.companies] })),
      updateCompany: (sn, updates) =>
        set((s) => ({
          companies: s.companies.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        })),
      deleteCompany: (sn) => set((s) => ({ companies: s.companies.filter((item) => item.sn !== sn) })),

      addDepartment: (item) => set((s) => ({ departments: [item, ...s.departments] })),
      updateDepartment: (sn, updates) =>
        set((s) => ({
          departments: s.departments.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        })),
      deleteDepartment: (sn) => set((s) => ({ departments: s.departments.filter((item) => item.sn !== sn) })),

      addUser: (item) => set((s) => ({ users: [item, ...s.users] })),
      updateUser: (sn, updates) =>
        set((s) => ({
          users: s.users.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        })),
      deleteUser: (sn) => set((s) => ({ users: s.users.filter((item) => item.sn !== sn) })),

      addRole: (item) => set((s) => ({ roles: [item, ...s.roles] })),
      updateRole: (sn, updates) =>
        set((s) => ({
          roles: s.roles.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item
          ),
        })),
      deleteRole: (sn) => set((s) => ({ roles: s.roles.filter((item) => item.sn !== sn) })),

      resetToMock: () => set({ ...getInitialState() }),
    }),
    {
      name: 'config-data',
    }
  )
);

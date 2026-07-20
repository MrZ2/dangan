import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Fonds, SecLevel, Category, Company, Department, User, Role } from '@/types/config';
import { logAction } from '@/store/useLogStore';
import { FONDS_DATA, SEC_LEVELS, CATEGORIES, MOCK_COMPANIES, MOCK_DEPTS, MOCK_USERS, MOCK_ROLES } from '@/mock/data/config';

interface ConfigState {
  fonds: Fonds[];
  secLevels: SecLevel[];
  categories: Category[];
  companies: Company[];
  departments: Department[];
  users: User[];
  roles: Role[];
  nextQz: number;
  nextMj: number;
  nextLm: number;
  nextCat: number;
  nextRo: number;

  addFonds: (item: Fonds) => void;
  updateFonds: (sn: string, updates: Partial<Fonds>) => void;
  deleteFonds: (sn: string) => void;

  addSecLevel: (item: SecLevel) => void;
  updateSecLevel: (sn: string, updates: Partial<SecLevel>) => void;
  deleteSecLevel: (sn: string) => void;

  addCategory: (item: Category) => void;
  updateCategory: (sn: string, updates: Partial<Category>) => void;
  deleteCategory: (sn: string) => void;

  addCompany: (item: Company) => void;
  updateCompany: (sn: string, updates: Partial<Company>) => void;
  deleteCompany: (sn: string) => void;

  addDepartment: (item: Department) => void;
  updateDepartment: (sn: string, updates: Partial<Department>) => void;
  deleteDepartment: (sn: string) => void;

  addUser: (item: User) => void;
  updateUser: (sn: string, updates: Partial<User>) => void;
  deleteUser: (sn: string) => void;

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
    nextQz: 4,
    nextMj: 6,
    nextLm: 10,
    nextCat: 10,
    nextRo: 4,
  };
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      ...getInitialState(),

      addFonds: (item) => {
        set((s) => ({ fonds: [item, ...s.fonds], nextQz: s.nextQz + 1 }));
        logAction('全宗管理', '新增', item.sn, '新增全宗记录');
      },
      updateFonds: (sn, updates) => {
        set((s) => ({
          fonds: s.fonds.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item,
          ),
        }));
        logAction('全宗管理', '编辑', sn, '编辑全宗记录');
      },
      deleteFonds: (sn) => {
        set((s) => ({ fonds: s.fonds.filter((item) => item.sn !== sn) }));
        logAction('全宗管理', '删除', sn, '删除全宗记录');
      },

      addSecLevel: (item) => {
        set((s) => ({ secLevels: [item, ...s.secLevels], nextMj: s.nextMj + 1 }));
        logAction('密级设置', '新增', item.sn, '新增密级记录');
      },
      updateSecLevel: (sn, updates) => {
        set((s) => ({
          secLevels: s.secLevels.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item,
          ),
        }));
        logAction('密级设置', '编辑', sn, '编辑密级记录');
      },
      deleteSecLevel: (sn) => {
        set((s) => ({ secLevels: s.secLevels.filter((item) => item.sn !== sn) }));
        logAction('密级设置', '删除', sn, '删除密级记录');
      },

      addCategory: (item) => {
        set((s) => ({ categories: [item, ...s.categories], nextLm: s.nextLm + 1, nextCat: s.nextCat + 1 }));
        logAction('类目管理', '新增', item.sn, '新增类目记录');
      },
      updateCategory: (sn, updates) => {
        set((s) => ({
          categories: s.categories.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item,
          ),
        }));
        logAction('类目管理', '编辑', sn, '编辑类目记录');
      },
      deleteCategory: (sn) => {
        set((s) => ({ categories: s.categories.filter((item) => item.sn !== sn) }));
        logAction('类目管理', '删除', sn, '删除类目记录');
      },

      addCompany: (item) => {
        set((s) => ({ companies: [item, ...s.companies] }));
        logAction('单位管理', '新增', item.sn, '新增单位记录');
      },
      updateCompany: (sn, updates) => {
        set((s) => ({
          companies: s.companies.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item,
          ),
        }));
        logAction('单位管理', '编辑', sn, '编辑单位记录');
      },
      deleteCompany: (sn) => {
        set((s) => ({ companies: s.companies.filter((item) => item.sn !== sn) }));
        logAction('单位管理', '删除', sn, '删除单位记录');
      },

      addDepartment: (item) => {
        set((s) => ({ departments: [item, ...s.departments] }));
        logAction('部门管理', '新增', item.sn, '新增部门记录');
      },
      updateDepartment: (sn, updates) => {
        set((s) => ({
          departments: s.departments.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item,
          ),
        }));
        logAction('部门管理', '编辑', sn, '编辑部门记录');
      },
      deleteDepartment: (sn) => {
        set((s) => ({ departments: s.departments.filter((item) => item.sn !== sn) }));
        logAction('部门管理', '删除', sn, '删除部门记录');
      },

      addUser: (item) => {
        set((s) => ({ users: [item, ...s.users] }));
        logAction('用户管理', '新增', item.sn, '新增用户记录');
      },
      updateUser: (sn, updates) => {
        set((s) => ({
          users: s.users.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item,
          ),
        }));
        logAction('用户管理', '编辑', sn, '编辑用户记录');
      },
      deleteUser: (sn) => {
        set((s) => ({ users: s.users.filter((item) => item.sn !== sn) }));
        logAction('用户管理', '删除', sn, '删除用户记录');
      },

      addRole: (item) => {
        set((s) => ({ roles: [item, ...s.roles], nextRo: s.nextRo + 1 }));
        logAction('角色管理', '新增', item.sn, '新增角色记录');
      },
      updateRole: (sn, updates) => {
        set((s) => ({
          roles: s.roles.map((item) =>
            item.sn === sn ? { ...item, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : item,
          ),
        }));
        logAction('角色管理', '编辑', sn, '编辑角色记录');
      },
      deleteRole: (sn) => {
        set((s) => ({ roles: s.roles.filter((item) => item.sn !== sn) }));
        logAction('角色管理', '删除', sn, '删除角色记录');
      },

      resetToMock: () => set({ ...getInitialState() }),
    }),
    {
      name: 'config-data',
      version: 2,
      merge: (persistedState, currentState) => {
        if (!persistedState) return currentState;
        const p = persistedState as any;
        return {
          ...currentState,
          ...p,
          fonds: p.fonds ?? currentState.fonds,
          secLevels: p.secLevels ?? currentState.secLevels,
          categories: p.categories ?? currentState.categories,
          companies: p.companies ?? currentState.companies,
          departments: p.departments ?? currentState.departments,
          users: p.users ?? currentState.users,
          roles: p.roles ?? currentState.roles,
          nextQz: p.nextQz ?? currentState.nextQz,
          nextMj: p.nextMj ?? currentState.nextMj,
          nextLm: p.nextLm ?? currentState.nextLm,
          nextCat: p.nextCat ?? currentState.nextCat,
          nextRo: p.nextRo ?? currentState.nextRo,
        };
      },
    },
  ),
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** 操作日志 */
export interface OperationLog {
  id: string;
  operator: string;
  module: string;
  action: string;
  target: string;
  detail: string;
  time: string;
  ip: string;
}

const MOCK_LOGS: OperationLog[] = [
  { id: 'LOG-001', operator: '张立', module: '档案管理', action: '新增', target: 'DA-2025-007', detail: '新增档案：2025年安全培训材料', time: '2025-07-10 09:30:15', ip: '192.168.1.100' },
  { id: 'LOG-002', operator: '赵刚', module: '库房管理', action: '编辑', target: 'KF-001', detail: '修改主档案库房面积：200→220㎡', time: '2025-07-10 09:15:00', ip: '192.168.1.101' },
  { id: 'LOG-003', operator: '李芳', module: '借阅管理', action: '审批', target: 'JY-2026-003', detail: '审批通过王五的借阅申请', time: '2025-07-09 16:45:30', ip: '192.168.1.102' },
  { id: 'LOG-004', operator: '管理员', module: '基础配置', action: '新增', target: 'CAT-007', detail: '新增类目：合同协议（文书档案子级）', time: '2025-07-09 14:20:00', ip: '192.168.1.100' },
  { id: 'LOG-005', operator: '王强', module: '借阅管理', action: '归还', target: 'JY-2026-002', detail: '确认归还：2025年3月会计凭证', time: '2025-07-09 11:10:00', ip: '192.168.1.103' },
  { id: 'LOG-006', operator: '赵刚', module: '库房管理', action: '新增', target: 'RK-2025-006', detail: '入库单：档案盒HX-D02-0003入库', time: '2025-07-08 15:30:00', ip: '192.168.1.101' },
  { id: 'LOG-007', operator: '管理员', module: '审批管理', action: '新增', target: 'FLOW-004', detail: '创建审批流程：人事档案审批流程', time: '2025-07-08 10:00:00', ip: '192.168.1.100' },
  { id: 'LOG-008', operator: '孙丽', module: '审批管理', action: '审批', target: 'AP-003', detail: '审批通过（分管领导终审步骤）', time: '2025-07-08 09:30:00', ip: '192.168.1.104' },
  { id: 'LOG-009', operator: '周明', module: '档案管理', action: '删除', target: 'DA-2025-099', detail: '删除废弃档案：2019年临时文件', time: '2025-07-07 17:00:00', ip: '192.168.1.105' },
  { id: 'LOG-010', operator: '张立', module: '借阅管理', action: '审批', target: 'JY-2026-001', detail: '驳回张三借阅申请：材料不全', time: '2025-07-07 14:00:00', ip: '192.168.1.100' },
  { id: 'LOG-011', operator: '陈敏', module: '借阅管理', action: '新增', target: 'JY-2026-006', detail: '提交借阅申请：2025年度党群工作文件汇编', time: '2025-07-07 10:30:00', ip: '192.168.1.106' },
  { id: 'LOG-012', operator: '管理员', module: '基础配置', action: '编辑', target: 'ROLE_ADMIN', detail: '修改角色权限：系统管理员增加审批管理权限', time: '2025-07-06 16:00:00', ip: '192.168.1.100' },
];

/** 操作日志记录器 */
let addLogFn: ((log: OperationLog) => void) | null = null;

/** 注册日志写入函数 */
export function registerLogWriter(fn: (log: OperationLog) => void): void {
  addLogFn = fn;
}

/** 写入操作日志 */
export function logAction(
  module: string,
  action: string,
  target: string,
  detail: string,
  operator = '当前用户',
): void {
  if (!addLogFn) return;
  addLogFn({
    id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    operator,
    module,
    action,
    target,
    detail,
    time: new Date().toLocaleString('zh-CN'),
    ip: 'localhost',
  });
}

interface LogState {
  logs: OperationLog[];
  addLog: (log: OperationLog) => void;
  clearLogs: () => void;
  resetToMock: () => void;
}

export const useLogStore = create<LogState>()(
  persist(
    (set) => ({
      logs: [...MOCK_LOGS],
      addLog: (log) => set((s) => ({ logs: [log, ...s.logs] })),
      clearLogs: () => set({ logs: [] }),
      resetToMock: () => set({ logs: [...MOCK_LOGS] }),
    }),
    {
      name: 'log-data',
      version: 2,
      merge: (persistedState, currentState) => {
        if (!persistedState) return currentState;
        const p = persistedState as any;
        return {
          ...currentState,
          ...p,
          logs: p.logs ?? currentState.logs,
        };
      },
    },
  ),
);

// 初始化时注册日志写入函数
registerLogWriter((log) => {
  useLogStore.getState().addLog(log);
});


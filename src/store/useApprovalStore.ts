import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ApprovalFlow, ApprovalInstance, ApprovalAction } from '@/types/approval';
import { logAction } from '@/store/useLogStore';
import { MOCK_FLOWS, MOCK_INSTANCES } from '@/mock/data/approval';

interface ApprovalState {
  flows: ApprovalFlow[];
  instances: ApprovalInstance[];
  nextFlow: number;
  nextAp: number;

  // Flow CRUD
  addFlow: (flow: ApprovalFlow) => void;
  updateFlow: (id: string, updates: Partial<ApprovalFlow>) => void;
  deleteFlow: (id: string) => void;

  // Instance CRUD
  addInstance: (instance: ApprovalInstance) => void;
  updateInstance: (id: string, updates: Partial<ApprovalInstance>) => void;
  deleteInstance: (id: string) => void;

  // Approval action
  submitApproval: (instanceId: string, level: number, action: ApprovalAction) => void;

  resetToMock: () => void;
}

function getInitialState() {
  return {
    flows: [...MOCK_FLOWS],
    instances: [...MOCK_INSTANCES],
    nextFlow: 4,
    nextAp: 4,
  };
}

export const useApprovalStore = create<ApprovalState>()(
  persist(
    (set, get) => ({
      ...getInitialState(),

      addFlow: (flow) => { set((s) => ({ flows: [flow, ...s.flows], nextFlow: s.nextFlow + 1 })); logAction('审批管理', '新增', flow.id, '新增审批流程：' + flow.name); },
      updateFlow: (id, updates) => {
        set((s) => ({
          flows: s.flows.map((f) => (f.id === id ? { ...f, ...updates, updateTime: new Date().toLocaleString('zh-CN') } : f)),
        }));
        logAction('审批管理', '编辑', id, '编辑审批流程');
      },
      deleteFlow: (id) => { const f = get().flows.find(fl => fl.id === id); set((s) => ({ flows: s.flows.filter((fl) => fl.id !== id) })); if(f) logAction('审批管理', '删除', id, '删除审批流程：' + f.name); },

      addInstance: (instance) => set((s) => ({ instances: [instance, ...s.instances], nextAp: s.nextAp + 1 })),
      updateInstance: (id, updates) =>
        set((s) => ({
          instances: s.instances.map((i) => (i.id === id ? { ...i, ...updates } : i)),
        })),
      deleteInstance: (id) => set((s) => ({ instances: s.instances.filter((i) => i.id !== id) })),

      submitApproval: (instanceId, level, action) => {
        const { instances, flows, updateInstance } = get();
        const instance = instances.find((i) => i.id === instanceId);
        if (!instance) return;

        const flow = flows.find((f) => f.id === instance.flowId);
        if (!flow) return;

        // Update the step result
        const newSteps = instance.steps.map((step) => {
          if (step.level !== level) return step;
          const newResults = [...step.results.filter((r) => r.approver !== action.approver), action];

          // Determine step status
          let stepStatus: 'pending' | 'approved' | 'rejected' = 'pending';
          if (action.action === 'rejected') {
            stepStatus = 'rejected';
          } else if (step.mode === 'single') {
            stepStatus = 'approved';
          } else if (step.mode === 'joint') {
            const allApproved = step.approvers.every((a) =>
              newResults.some((r) => r.approver === a && r.action === 'approved')
            );
            stepStatus = allApproved ? 'approved' : 'pending';
          }

          return { ...step, results: newResults, status: stepStatus };
        });

        // Determine overall status
        const rejectedStep = newSteps.find((s) => s.status === 'rejected');
        const allApproved = newSteps.every((s) => s.status === 'approved');
        let newStatus = instance.status;
        let newLevel = instance.currentLevel;

        if (rejectedStep) {
          newStatus = 'rejected';
        } else if (allApproved) {
          newStatus = 'approved';
        } else {
          // Advance to next pending level
          const nextPending = newSteps.find((s) => s.status === 'pending' && s.level > instance.currentLevel);
          if (nextPending) {
            newLevel = nextPending.level;
          }
        }

        logAction('审批管理', '审批', instanceId, '审批操作：' + action.action + ' - ' + action.comment);
        updateInstance(instanceId, {
          steps: newSteps,
          currentLevel: newLevel,
          status: newStatus,
          finishTime: newStatus !== 'pending' ? new Date().toLocaleString('zh-CN') : '',
        });
      },

      resetToMock: () => set({ ...getInitialState() }),
    }),
    {
      name: 'approval-data',
      version: 2,
      merge: (persistedState, currentState) => {
        if (!persistedState) return currentState;
        const p = persistedState as any;
        return {
          ...currentState,
          ...p,
          flows: p.flows ?? currentState.flows,
          instances: p.instances ?? currentState.instances,
          nextFlow: p.nextFlow ?? currentState.nextFlow,
          nextAp: p.nextAp ?? currentState.nextAp,
        };
      },
    }
  )
);

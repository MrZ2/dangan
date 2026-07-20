/** 审批步骤定义 */
export interface ApprovalStepDef {
  level: number;
  name: string;
  mode: 'single' | 'joint';      // 单审：任一人通过即可；会审：全部通过
  approvers: string[];            // 审批人列表
}

/** 审批流程类型 */
export type ApprovalType = 'add' | 'borrow';  // 档案增加 / 借阅

/** 审批流程定义 */
export interface ApprovalFlow {
  id: string;
  type: ApprovalType;             // 流程类型
  name: string;
  desc: string;
  categories: string[];           // 适用类目（类目名称）
  steps: ApprovalStepDef[];       // 审批步骤
  cc: string[];                   // 抄送人
  status: string;                 // 启用/停用
  creator: string;
  createTime: string;
  updateTime: string;
}

/** 审批步骤结果 - 单个人 */
export interface ApprovalAction {
  approver: string;
  action: 'approved' | 'rejected';
  comment: string;
  time: string;
}

/** 审批步骤结果 */
export interface ApprovalStepResult {
  level: number;
  name: string;
  mode: 'single' | 'joint';
  approvers: string[];
  results: ApprovalAction[];       // 各审批人的操作
  status: 'pending' | 'approved' | 'rejected';
}

/** 审批实例 */
export interface ApprovalInstance {
  id: string;
  type: ApprovalType;             // 实例类型
  flowId: string;
  flowName: string;
  archiveCode: string;            // 档案号
  archiveTitle: string;           // 档案标题
  category: string;               // 一级类目
  applicant: string;
  applyDate: string;
  currentLevel: number;           // 当前审批级别
  steps: ApprovalStepResult[];    // 各步骤结果
  status: 'pending' | 'approved' | 'rejected';
  cc: string[];                   // 抄送人列表
  ccRead: string[];               // 已确认阅读的抄送人
  finishTime: string;
}

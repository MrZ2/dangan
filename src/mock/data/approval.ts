import type { ApprovalFlow, ApprovalInstance } from '@/types/approval';

export const MOCK_FLOWS: ApprovalFlow[] = [
  {
    id: 'FLOW-001',
    name: '机密档案审批流程',
    desc: '适用于机密级别档案的借阅审批，需三级审批',
    categories: ['文书档案', '会计档案'],
    steps: [
      { level: 1, name: '部门负责人审批', mode: 'single', approvers: ['张立', '李芳'] },
      { level: 2, name: '档案管理员复核', mode: 'single', approvers: ['赵刚'] },
      { level: 3, name: '分管领导终审', mode: 'joint', approvers: ['张立', '孙丽'] },
    ],
    cc: ['陈敏', '周明'],
    status: '启用',
    creator: '管理员',
    createTime: '2025-06-01 09:00',
    updateTime: '2025-06-15 10:00',
  },
  {
    id: 'FLOW-002',
    name: '科技档案审批流程',
    desc: '适用于科技档案的借阅审批，需两级审批',
    categories: ['科技档案'],
    steps: [
      { level: 1, name: '技术负责人审批', mode: 'single', approvers: ['王强', '赵刚'] },
      { level: 2, name: '总工程师终审', mode: 'single', approvers: ['王强'] },
    ],
    cc: ['孙丽'],
    status: '启用',
    creator: '管理员',
    createTime: '2025-06-10 14:00',
    updateTime: '2025-06-10 14:00',
  },
  {
    id: 'FLOW-003',
    name: '普通档案审批流程',
    desc: '适用于公开/内部级别档案，单级审批即可',
    categories: ['人事档案'],
    steps: [
      { level: 1, name: '部门负责人审批', mode: 'single', approvers: ['张立', '孙丽', '李芳'] },
    ],
    cc: ['周明'],
    status: '启用',
    creator: '管理员',
    createTime: '2025-06-05 08:00',
    updateTime: '2025-06-05 08:00',
  },
];

export const MOCK_INSTANCES: ApprovalInstance[] = [
  {
    id: 'AP-001',
    flowId: 'FLOW-001',
    flowName: '机密档案审批流程',
    archiveCode: 'DA-2025-004',
    archiveTitle: '2025年3月会计凭证',
    category: '会计档案',
    applicant: '陈敏',
    applyDate: '2025-07-01 10:30',
    currentLevel: 2,
    steps: [
      {
        level: 1, name: '部门负责人审批', mode: 'single', approvers: ['张立', '李芳'],
        results: [
          { approver: '李芳', action: 'approved', comment: '同意借阅', time: '2025-07-02 09:00' },
        ],
        status: 'approved',
      },
      {
        level: 2, name: '档案管理员复核', mode: 'single', approvers: ['赵刚'],
        results: [],
        status: 'pending',
      },
      {
        level: 3, name: '分管领导终审', mode: 'joint', approvers: ['张立', '孙丽'],
        results: [],
        status: 'pending',
      },
    ],
    status: 'pending',
    cc: ['陈敏', '周明'],
    ccRead: [],
    finishTime: '',
  },
  {
    id: 'AP-002',
    flowId: 'FLOW-002',
    flowName: '科技档案审批流程',
    archiveCode: 'DA-2025-003',
    archiveTitle: '办公楼改扩建项目档案',
    category: '科技档案',
    applicant: '周明',
    applyDate: '2025-07-02 15:00',
    currentLevel: 1,
    steps: [
      {
        level: 1, name: '技术负责人审批', mode: 'single', approvers: ['王强', '赵刚'],
        results: [],
        status: 'pending',
      },
      {
        level: 2, name: '总工程师终审', mode: 'single', approvers: ['王强'],
        results: [],
        status: 'pending',
      },
    ],
    status: 'pending',
    cc: ['孙丽'],
    ccRead: [],
    finishTime: '',
  },
  {
    id: 'AP-003',
    flowId: 'FLOW-001',
    flowName: '机密档案审批流程',
    archiveCode: 'DA-2025-005',
    archiveTitle: '2024年度人事任免文件',
    category: '文书档案',
    applicant: '张三',
    applyDate: '2025-06-28 09:00',
    currentLevel: 3,
    steps: [
      {
        level: 1, name: '部门负责人审批', mode: 'single', approvers: ['张立', '李芳'],
        results: [
          { approver: '张立', action: 'approved', comment: '同意', time: '2025-06-28 14:00' },
        ],
        status: 'approved',
      },
      {
        level: 2, name: '档案管理员复核', mode: 'single', approvers: ['赵刚'],
        results: [
          { approver: '赵刚', action: 'approved', comment: '材料齐全', time: '2025-06-29 10:00' },
        ],
        status: 'approved',
      },
      {
        level: 3, name: '分管领导终审', mode: 'joint', approvers: ['张立', '孙丽'],
        results: [],
        status: 'pending',
      },
    ],
    status: 'pending',
    cc: ['陈敏', '周明'],
    ccRead: ['陈敏'],
    finishTime: '',
  },
  {
    id: 'AP-004',
    flowId: 'FLOW-003',
    flowName: '普通档案审批流程',
    archiveCode: 'DA-2025-001',
    archiveTitle: '2025年度党群工作文件汇编',
    category: '文书档案',
    applicant: '李四',
    applyDate: '2025-06-25 11:00',
    currentLevel: 1,
    steps: [
      {
        level: 1, name: '部门负责人审批', mode: 'single', approvers: ['张立', '孙丽', '李芳'],
        results: [
          { approver: '孙丽', action: 'rejected', comment: '材料不完整，需补充', time: '2025-06-26 08:00' },
        ],
        status: 'rejected',
      },
    ],
    status: 'rejected',
    cc: ['周明'],
    ccRead: ['周明'],
    finishTime: '2025-06-26 08:00',
  },
];

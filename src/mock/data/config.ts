import type { Fonds, SecLevel, Category, Company, Department, User, Role } from '@/types/config';

export const FONDS_DATA: Fonds[] = [
  {sn:'QZ-2025-001',code:'Z001',name:'XX集团全宗',desc:'集团总部档案全宗',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-06-01 08:00'},
  {sn:'QZ-2025-002',code:'Z002',name:'XX科技全宗',desc:'科技子公司档案全宗',status:'启用',submitter:'管理员',submitTime:'2025-02-15 10:00',updateTime:'2025-05-20 14:00'},
  {sn:'QZ-2025-003',code:'Z003',name:'XX制造全宗',desc:'制造子公司档案全宗',status:'启用',submitter:'管理员',submitTime:'2025-03-01 11:00',updateTime:'2025-06-10 16:00'},
  {sn:'QZ-2025-004',code:'Z004',name:'历史档案全宗',desc:'2010年前历史档案',status:'启用',submitter:'张立',submitTime:'2025-04-20 08:00',updateTime:'2025-06-15 09:00'},
  {sn:'QZ-2025-005',code:'Z005',name:'临时全宗',desc:'待分类档案临时存放',status:'停用',submitter:'管理员',submitTime:'2025-05-10 14:00',updateTime:'2025-06-28 11:00'}
];

export const SEC_LEVELS: SecLevel[] = [
  {sn:'MJ-2025-001',name:'公开',desc:'可对外公开的档案信息',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'MJ-2025-002',name:'内部',desc:'仅限公司内部人员查阅',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'MJ-2025-003',name:'秘密',desc:'需经部门负责人审批方可查阅',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'MJ-2025-004',name:'机密',desc:'需经多级审批方可查阅，不可外传',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'MJ-2025-005',name:'绝密',desc:'最高密级，仅限授权人员查阅',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-06-01 10:00'}
];

export const CATEGORIES: Category[] = [
  {sn:'LM-2025-001',code:'CAT-001',name:'文书档案',parent:'',level:1,sort:1,status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'LM-2025-002',code:'CAT-002',name:'科技档案',parent:'',level:1,sort:2,status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'LM-2025-003',code:'CAT-003',name:'会计档案',parent:'',level:1,sort:3,status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'LM-2025-011',code:'CAT-011',name:'党群工作类',parent:'文书档案',level:2,sort:1,status:'启用',submitter:'张立',submitTime:'2025-02-10 10:00',updateTime:'2025-02-10 10:00'},
  {sn:'LM-2025-012',code:'CAT-012',name:'行政管理类',parent:'文书档案',level:2,sort:2,status:'启用',submitter:'张立',submitTime:'2025-02-10 10:00',updateTime:'2025-02-10 10:00'},
  {sn:'LM-2025-021',code:'CAT-021',name:'基建档案',parent:'科技档案',level:2,sort:1,status:'启用',submitter:'王强',submitTime:'2025-03-05 14:00',updateTime:'2025-03-05 14:00'}
];

export const MOCK_COMPANIES: Company[] = [
  {sn:'GS-2025-001',code:'GS001',name:'XX集团有限公司',shortName:'XX集团',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'GS-2025-002',code:'GS002',name:'XX科技有限公司',shortName:'XX科技',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'GS-2025-003',code:'GS003',name:'XX制造有限公司',shortName:'XX制造',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'}
];

export const MOCK_DEPTS: Department[] = [
  {sn:'BM-2025-001',code:'DEPT001',name:'档案管理部',company:'XX集团有限公司',parent:'',manager:'张立',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'BM-2025-002',code:'DEPT002',name:'财务部',company:'XX集团有限公司',parent:'',manager:'李芳',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'BM-2025-003',code:'DEPT003',name:'人力资源部',company:'XX集团有限公司',parent:'',manager:'孙丽',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'BM-2025-004',code:'DEPT004',name:'工程管理部',company:'XX集团有限公司',parent:'',manager:'王强',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'BM-2025-005',code:'DEPT005',name:'采购部',company:'XX集团有限公司',parent:'',manager:'周明',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'}
];

export const MOCK_USERS: User[] = [
  {sn:'YH-2025-001',username:'zhangli',realName:'张立',dept:'档案管理部',company:'XX集团有限公司',role:'档案管理员',phone:'13800001001',email:'zhangli@xx.com',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'YH-2025-002',username:'lifang',realName:'李芳',dept:'财务部',company:'XX集团有限公司',role:'普通用户',phone:'13800001002',email:'lifang@xx.com',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'YH-2025-003',username:'wangqiang',realName:'王强',dept:'工程管理部',company:'XX集团有限公司',role:'部门管理员',phone:'13800001003',email:'wangqiang@xx.com',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'YH-2025-004',username:'zhaogang',realName:'赵刚',dept:'档案管理部',company:'XX集团有限公司',role:'档案管理员',phone:'13800001004',email:'zhaogang@xx.com',status:'启用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'YH-2025-005',username:'chenmin',realName:'陈敏',dept:'品牌部',company:'XX集团有限公司',role:'普通用户',phone:'13800001005',email:'chenmin@xx.com',status:'停用',submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-06-01 10:00'}
];

export const MOCK_ROLES: Role[] = [
  {sn:'JS-2025-001',code:'ROLE_ADMIN',name:'系统管理员',desc:'拥有所有权限',status:'启用',permissions:['dashboard','approval','archives','archives-ledger','archives-upload','receiving','receiving-pre','receiving-create','receiving-group','warehouse','warehouse-storage','warehouse-box','warehouse-inbound','warehouse-outbound','warehouse-shelving','warehouse-unshelving','warehouse-compact','warehouse-temp','warehouse-access','borrowing','borrowing-pending','borrowing-apply','borrowing-electronic','borrowing-physical','borrowing-return','borrowing-search','search','reports','config','config-fonds','config-sec','config-cat','config-role','logs'],submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'JS-2025-002',code:'ROLE_ARCH_MGR',name:'档案管理员',desc:'管理档案的增删改查及库房操作',status:'启用',permissions:['dashboard','archives','archives-ledger','archives-upload','receiving','receiving-pre','receiving-create','receiving-group','warehouse','warehouse-storage','warehouse-box','warehouse-inbound','warehouse-outbound','warehouse-shelving','warehouse-unshelving','warehouse-compact','warehouse-temp','warehouse-access','borrowing','borrowing-pending','borrowing-apply','borrowing-electronic','borrowing-physical','borrowing-return','borrowing-search','search','reports','config','config-fonds','config-sec','config-cat','config-role'],submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'JS-2025-003',code:'ROLE_DEPT_MGR',name:'部门管理员',desc:'管理本部门档案',status:'启用',permissions:['dashboard','archives','archives-ledger','archives-upload','borrowing','borrowing-apply','borrowing-search','search','reports'],submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'JS-2025-004',code:'ROLE_USER',name:'普通用户',desc:'查看和借阅档案',status:'启用',permissions:['dashboard','archives','archives-ledger','borrowing','borrowing-apply','borrowing-search','search','reports'],submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'},
  {sn:'JS-2025-005',code:'ROLE_AUDITOR',name:'审计员',desc:'审计档案操作日志',status:'启用',permissions:['dashboard','archives','archives-ledger','search','reports','logs'],submitter:'管理员',submitTime:'2025-01-10 09:00',updateTime:'2025-01-10 09:00'}
];

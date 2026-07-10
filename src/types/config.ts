/** 全宗配置 */
export interface Fonds {
  sn: string;
  code: string;
  name: string;
  desc: string;
  status: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
}

/** 密级设置 */
export interface SecLevel {
  sn: string;
  name: string;
  desc: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
}

/** 类目管理 */
export interface Category {
  sn: string;
  code: string;
  name: string;
  parent: string;
  level: number;
  sort: number;
  status: string;
  children?: Category[];
  submitter: string;
  submitTime: string;
  updateTime: string;
}

/** 权限 - 公司 */
export interface Company {
  sn: string;
  code: string;
  name: string;
  shortName: string;
  status: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
}

/** 权限 - 部门 */
export interface Department {
  sn: string;
  code: string;
  name: string;
  company: string;
  parent: string;
  manager: string;
  status: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
}

/** 权限 - 用户 */
export interface User {
  sn: string;
  username: string;
  realName: string;
  dept: string;
  company: string;
  role: string;
  phone: string;
  email: string;
  status: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
}

/** 权限 - 角色 */
export interface Role {
  sn: string;
  code: string;
  name: string;
  desc: string;
  status: string;
  permissions?: string[];
  submitter: string;
  submitTime: string;
  updateTime: string;
}

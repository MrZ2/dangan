/** 操作日志 */
export interface OperationLog {
  id: string;
  operator: string;
  module: string;        // 模块：档案管理/借阅管理/库房管理/基础配置/审批管理
  action: string;        // 操作：新增/编辑/删除/审批/归还
  target: string;        // 操作对象（档案号/借阅编号等）
  detail: string;        // 操作详情
  time: string;
  ip: string;
}

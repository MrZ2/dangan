export interface MenuItem {
  k: string;
  icon: string;
  l: string;
  s: SubMenuItem[];
}

export interface SubMenuItem {
  k: string;
  l: string;
}

export const MENUS: MenuItem[] = [
  {k:'dashboard', icon:'📊', l:'数据看板', s:[]},
  {k:'approval',  icon:'✅', l:'审批管理', s:[
    {k:'approval-flow',    l:'审批流程'},
    {k:'approval-records', l:'审批记录'},
    {k:'approval-pending', l:'待我审批'}
  ]},
  {k:'archives',  icon:'📁', l:'档案管理', s:[
    {k:'archives-ledger', l:'档案台账'},
    {k:'archives-upload', l:'批量上传档案'}
  ]},
  {k:'receiving', icon:'📥', l:'档案接收', s:[
    {k:'receiving-pre',    l:'预归档文件'},
    {k:'receiving-create', l:'接收建档'},
    {k:'receiving-group',  l:'档案组卷'}
  ]},
  {k:'warehouse', icon:'🏭', l:'库房管理', s:[
    {k:'warehouse-storage',    l:'案库管理'},
    {k:'warehouse-box',        l:'档案盒管理'},
    {k:'warehouse-inbound',    l:'入库单'},
    {k:'warehouse-outbound',   l:'出库单'},
    {k:'warehouse-shelving',   l:'上架单'},
    {k:'warehouse-unshelving', l:'下架单'},
    {k:'warehouse-compact',    l:'密集柜信息'},
    {k:'warehouse-temp',       l:'温湿度登记'},
    {k:'warehouse-access',     l:'人员出入库登记'}
  ]},
  {k:'borrowing', icon:'📖', l:'档案借阅', s:[
    {k:'borrowing-pending',    l:'借阅待处置'},
    {k:'borrowing-apply',      l:'借阅申请'},
    {k:'borrowing-return',     l:'档案归还'},
  ]},
  {k:'config',   icon:'⚙️', l:'基础配置', s:[
    {k:'config-fonds', l:'全宗管理'},
    {k:'config-sec',   l:'密级设置'},
    {k:'config-cat',   l:'类目管理'},
    {k:'config-role',  l:'角色管理'}
  ]},
  {k:'logs', icon:'📋', l:'操作日志', s:[]}
];

/** Get breadcrumb labels for navigation context */
export function getBreadcrumb(main: string, sub?: string): string[] {
  const menu = MENUS.find(m => m.k === main);
  if (!menu) return [];
  const crumbs = [menu.l];
  if (sub) {
    const subItem = menu.s.find(s => s.k === sub);
    if (subItem) crumbs.push(subItem.l);
  }
  return crumbs;
}

import type { FileAttachment } from './archive';

/** 库房 */
export interface Warehouse {
  sn: string;
  code: string;
  name: string;
  fonds: string;
  fondsNo: string;
  company: string;
  area: number;
  addr: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
}

/** 档案盒内档案项 */
export interface BoxArchive {
  caseNo: string;
  caseDesc: string;
  caseName: string;
  secLv: string;
}

/** 档案盒 */
export interface ArchiveBox {
  sn: string;
  code: string;
  barcode: string;
  spec: string;
  fondsNo: string;
  fondsName: string;
  company: string;
  dept: string;
  startCase: string;
  endCase: string;
  packer: string;
  packDate: string;
  checker: string;
  checkTime: string;
  inWH: string;
  cabinet: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
  archives: BoxArchive[];
}

/** 入库单 */
export interface InboundOrder {
  code: string;
  wh: string;            // 入库案库
  date: string;          // 入库日期
  operator: string;      // 入库人
  reason: string;        // 入库说明
  boxes: string[];       // 入库明细(档案盒列表)
}

/** 出库单 */
export interface OutboundOrder {
  code: string;
  wh: string;            // 出库案库
  date: string;          // 出库日期
  operator: string;      // 出库人
  reason: string;        // 出库说明
  boxes: string[];       // 出库明细(档案盒列表)
}

/** 上架单 */
export interface ShelvingOrder {
  code: string;
  boxCode: string;       // 档案盒编号(选择)
  boxInfo: string;       // 盒号(回显)
  barcode: string;       // 条形码(回显)
  boxSpec: string;       // 盒规格(回显)
  packer: string;        // 装盒人(回显)
  packDate: string;      // 装盒日期(回显)
  inWH: string;          // 入库案库(回显)
  shelfCode: string;     // 库位编号(选择)
  fromLoc: string;
  toLoc: string;
  face: string;          // 所在面(回显)
  layer: string;         // 层号(回显)
  column: string;        // 栏位号(回显)
  columnName: string;    // 栏位名称(回显)
  verified: string;      // 已上架校验(回显)
  operator: string;
  time: string;
}

/** 下架单 */
export interface UnshelvingOrder {
  code: string;
  boxCode: string;       // 选择档案盒
  barcode: string;       // 条形码(回显)
  scanCode: string;      // 扫码输入(回显)
  boxNo: string;         // 盒号(回显)
  boxSpec: string;       // 盒规格(回显)
  fondsName: string;     // 全宗名称(回显)
  packer: string;        // 装盒人(回显)
  packDate: string;      // 装盒日期(回显)
  operator: string;      // 下架人
  time: string;          // 下架时间
  reason: string;        // 下架说明
}

/** 密集柜 */
export interface CompactShelf {
  code: string;
  wh: string;
  face: string;       // 所在面
  layer: string;      // 层号
  column: string;     // 栏位号
  columnName: string; // 栏位名称
  occupied: string;    // 是否占用
}

/** 温湿度记录 */
export interface TempHumidity {
  time: string;
  wh: string;
  temp: number;
  hum: number;
  recorder: string;
}

/** 出入库登记 */
export interface AccessLog {
  applicant: string;          // 申请人
  dept: string;               // 所属部门
  type: string;               // 类型：进入/离开
  applyTime: string;          // 申请时间
  wh: string;                 // 案库
  reason: string;             // 事由
}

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
  sn: string;
  code: string;
  boxCode: string;
  barcode: string;
  fondsName: string;
  startCase: string;
  endCase: string;
  packer: string;
  packDate: string;
  checker: string;
  checkTime: string;
  operator: string;
  inTime: string;
  wh: string;
  loc: string;
  status: string;
}

/** 出库单 */
export interface OutboundOrder {
  code: string;
  borrowId: string;
  boxCode: string;
  count: number;
  operator: string;
  time: string;
  purpose: string;
  status: string;
}

/** 上架单 */
export interface ShelvingOrder {
  code: string;
  boxCode: string;
  fromLoc: string;
  toLoc: string;
  operator: string;
  time: string;
}

/** 下架单 */
export interface UnshelvingOrder {
  code: string;
  boxCode: string;
  loc: string;
  reason: string;
  operator: string;
  time: string;
}

/** 密集柜 */
export interface CompactShelf {
  code: string;
  wh: string;
  loc: string;
  spec: string;
  cap: number;
  used: number;
}

/** 温湿度记录 */
export interface TempHumidity {
  time: string;
  wh: string;
  temp: number;
  hum: number;
  status: string;
  recorder: string;
}

/** 出入库登记 */
export interface AccessLog {
  time: string;
  person: string;
  dept: string;
  type: string;
  reason: string;
  wh: string;
  status: string;
}

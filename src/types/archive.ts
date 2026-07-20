/** 附件信息 */
export interface FileAttachment {
  name: string;
  summary: string;
  type: string;
}

/** 档案台账记录 */
export interface ArchiveLedger {
  sn: string;
  code: string;
  year: string;
  title: string;
  secLv: string;
  copies: number;
  cat1: string;
  cat2: string;
  respPerson: string;
  respDept: string;
  transferPerson: string;
  transferDept: string;
  fileDate: string;
  receiveDate: string;
  pages: number;
  summary: string;
  fondsNo: string;
  fondsName: string;
  whName: string;
  whNo: string;
  caseNo: string;
  caseName: string;
  seqNo: string;
  borrowStatus: string;
  borrower: string;
  preserveStatus: string;
  destroyTime: string;
  checkResult: string;
  checkTime: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
  approvalStatus?: string;  // 审批状态：待审批/已通过/已驳回
  approvalId?: string;       // 关联审批实例ID
  files: FileAttachment[];
}

/** 档案台账列定义 */
export interface LedgerColumn {
  key: string;
  label: string;
  cls: string;
  def: boolean;
}

/** 建档单 */
export interface BuildDoc {
  id: string;
  code: string;
  name: string;
  cat: string;
  fileCount: number;
  status: string;
  createTime: string;
  note: string;
}

/** 预归档文件 */
export interface PreArchive {
  sn: string;
  source: string;
  title: string;
  year: string;
  fileDate: string;
  cat1: string;
  cat2: string;
  copies: number;
  submitter: string;
  submitDept: string;
  receiveDate: string;
  status: string;
  submitTime: string;
  updateTime: string;
  approvalStatus?: string;  // 审批状态：审批中/已通过/已驳回
  approvalId?: string;       // 关联审批实例ID
  files: FileAttachment[];
}

/** 案卷 */
export interface CaseFile {
  sn: string;
  fonds: string;
  fondsNo: string;
  whName: string;
  whNo: string;
  code: string;
  name: string;
  secLv: string;
  desc: string;
  box: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
  archives: CaseArchive[];
}

export interface CaseArchive {
  seq: number;
  code: string;
  title: string;
  cat1: string;
  cat2: string;
  year: string;
  respPerson: string;
  respDept: string;
  pages: number;
  summary: string;
  uuid: string;
}

/** 借阅申请 */
export interface BorrowApply {
  sn: string;
  flowStatus: string;
  borrower: string;
  applyDate: string;
  returnDate: string;
  type: string;
  ano: string;
  title: string;
  secLv: string;
  archiveType?: string;           // 档案类型：电子档案/实物档案
  approvalId?: string;            // 关联的审批实例 ID
  returnStatus?: 'pending' | 'returned';  // 归还状态
  returnTime?: string;            // 归还时间
}

/** 接收建档 */
export interface ReceiveArchive {
  sn: string;
  archDate: string;
  code: string;
  secLv: string;
  respPerson: string;
  respDept: string;
  fondsNo: string;
  fondsName: string;
  title: string;
  year: string;
  fileDate: string;
  cat1: string;
  cat2: string;
  copies: number;
  status: string;
  submitter: string;
  submitTime: string;
  updateTime: string;
  approvalStatus?: string;  // 审批状态：审批中/已通过/已驳回
  approvalId?: string;       // 关联审批实例ID
  preArchiveSn?: string;     // 来源预归档流水号
  files: FileAttachment[];
}

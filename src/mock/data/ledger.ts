import type { ArchiveLedger, BuildDoc, PreArchive, CaseFile, BorrowApply, ReceiveArchive } from '@/types/archive';

export const LEDGER: ArchiveLedger[] = [
  {sn:'LS-2025-0001',code:'DA-2025-001',year:'2025',title:'2025年度党群工作文件汇编',secLv:'内部',copies:3,cat1:'文书档案',cat2:'党群工作类',respPerson:'张立',respDept:'党群工作部',transferPerson:'李明',transferDept:'党群工作部',fileDate:'2025-03-10',receiveDate:'2025-03-15',pages:156,summary:'包含2025年度党群工作相关文件、会议纪要、活动记录等材料',fondsNo:'Z001',fondsName:'XX集团全宗',whName:'主档案库房',whNo:'KF-001',caseNo:'AJ-2025-0001',caseName:'2025年度党群工作文件汇编',seqNo:'001',borrowStatus:'在库',borrower:'-',preserveStatus:'正常',destroyTime:'-',checkResult:'合格',checkTime:'2025-03-16',submitter:'张立',submitTime:'2025-03-16 10:30',updateTime:'2025-06-20 14:00',files:[{name:'党群工作年度总结.pdf',summary:'2025年度党群工作总结报告',type:'PDF'},{name:'党委会议纪要2025Q1.docx',summary:'第一季度党委会议纪要',type:'DOCX'}]},
  {sn:'LS-2025-0002',code:'DA-2025-002',year:'2025',title:'2025年第一季度行政发文',secLv:'公开',copies:2,cat1:'文书档案',cat2:'行政管理类',respPerson:'张立',respDept:'总经理办公室',transferPerson:'王芳',transferDept:'总经理办公室',fileDate:'2025-04-01',receiveDate:'2025-04-02',pages:88,summary:'2025年第一季度公司行政发文汇总，含通知、通报、决定等',fondsNo:'Z001',fondsName:'XX集团全宗',whName:'主档案库房',whNo:'KF-001',caseNo:'AJ-2025-0002',caseName:'2025年第一季度行政发文汇编',seqNo:'001',borrowStatus:'借出',borrower:'陈敏',preserveStatus:'正常',destroyTime:'-',checkResult:'合格',checkTime:'2025-04-03',submitter:'张立',submitTime:'2025-04-03 09:15',updateTime:'2025-04-03 09:15',files:[{name:'2025Q1行政发文汇总.docx',summary:'第一季度行政发文汇总文档',type:'DOCX'},{name:'发文登记表2025Q1.xlsx',summary:'发文登记明细表',type:'XLSX'}]},
  {sn:'LS-2025-0003',code:'DA-2025-003',year:'2025',title:'办公楼改扩建项目档案',secLv:'内部',copies:1,cat1:'科技档案',cat2:'基建档案',respPerson:'王强',respDept:'工程管理部',transferPerson:'赵刚',transferDept:'工程管理部',fileDate:'2025-05-15',receiveDate:'2025-05-20',pages:420,summary:'办公楼改扩建项目全套档案，含设计图纸、施工记录、验收报告等',fondsNo:'Z001',fondsName:'XX集团全宗',whName:'备用档案库房',whNo:'KF-002',caseNo:'AJ-2025-0003',caseName:'办公楼改扩建项目档案全集',seqNo:'001',borrowStatus:'借出',borrower:'周明',preserveStatus:'正常',destroyTime:'-',checkResult:'合格',checkTime:'2025-05-21',submitter:'王强',submitTime:'2025-05-21 16:00',updateTime:'2025-06-25 11:00',files:[{name:'设计图纸汇总.pdf',summary:'建筑设计全套图纸',type:'PDF'},{name:'施工日志.xlsx',summary:'施工过程记录',type:'XLSX'},{name:'竣工验收报告.docx',summary:'竣工验收正式报告',type:'DOCX'}]},
  {sn:'LS-2025-0004',code:'DA-2025-004',year:'2025',title:'2025年3月会计凭证',secLv:'机密',copies:1,cat1:'会计档案',cat2:'会计凭证',respPerson:'李芳',respDept:'财务部',transferPerson:'李芳',transferDept:'财务部',fileDate:'2025-04-05',receiveDate:'2025-04-10',pages:320,summary:'2025年3月份全部会计凭证，含记账凭证、原始凭证及附件',fondsNo:'Z001',fondsName:'XX集团全宗',whName:'财务档案专用库房',whNo:'KF-003',caseNo:'AJ-2025-0004',caseName:'2025年3月会计凭证册',seqNo:'001',borrowStatus:'在库',borrower:'-',preserveStatus:'正常',destroyTime:'-',checkResult:'合格',checkTime:'2025-04-11',submitter:'李芳',submitTime:'2025-04-11 08:30',updateTime:'2025-04-11 08:30',files:[{name:'3月记账凭证1-50号.pdf',summary:'记账凭证第1-50号',type:'PDF'},{name:'3月记账凭证51-100号.pdf',summary:'记账凭证第51-100号',type:'PDF'},{name:'3月原始凭证附件.zip',summary:'原始凭证扫描件',type:'ZIP'}]},
  {sn:'LS-2025-0005',code:'DA-2025-005',year:'2024',title:'2024年度人事任免文件',secLv:'机密',copies:1,cat1:'人事档案',cat2:'人事管理',respPerson:'孙丽',respDept:'人力资源部',transferPerson:'孙丽',transferDept:'人力资源部',fileDate:'2024-12-20',receiveDate:'2025-01-05',pages:65,summary:'2024年度公司人事任免、岗位调整等正式文件',fondsNo:'Z001',fondsName:'XX集团全宗',whName:'主档案库房',whNo:'KF-001',caseNo:'AJ-2025-0005',caseName:'2024年度人事任免文件汇编',seqNo:'001',borrowStatus:'在库',borrower:'-',preserveStatus:'正常',destroyTime:'-',checkResult:'合格',checkTime:'2025-01-06',submitter:'孙丽',submitTime:'2025-01-06 14:00',updateTime:'2025-01-06 14:00',files:[{name:'2024任免通知汇总.pdf',summary:'任免通知文件汇总',type:'PDF'},{name:'岗位调整记录.xlsx',summary:'岗位调整明细',type:'XLSX'}]},
  {sn:'LS-2025-0006',code:'DA-2025-006',year:'2025',title:'供应商合同汇编',secLv:'内部',copies:2,cat1:'文书档案',cat2:'行政管理类',respPerson:'周明',respDept:'采购部',transferPerson:'周明',transferDept:'采购部',fileDate:'2025-06-01',receiveDate:'2025-06-10',pages:280,summary:'2024-2025年度供应商合同、协议文件汇编',fondsNo:'Z001',fondsName:'XX集团全宗',whName:'主档案库房',whNo:'KF-001',caseNo:'AJ-2025-0006',caseName:'供应商合同汇编',seqNo:'001',borrowStatus:'在库',borrower:'-',preserveStatus:'正常',destroyTime:'-',checkResult:'合格',checkTime:'2025-06-11',submitter:'周明',submitTime:'2025-06-11 10:00',updateTime:'2025-06-11 10:00',files:[{name:'供应商合同2024.pdf',summary:'2024年度合同',type:'PDF'},{name:'供应商合同2025.pdf',summary:'2025年度合同',type:'PDF'}]}
];

export let NEXT_SN = 7;
export function genSn(): string { return 'LS-2025-'+String(NEXT_SN).padStart(4,'0'); }
export function genCode(): string { return 'DA-2025-'+String(NEXT_SN).padStart(3,'0'); }

export const LEDGER_COLS = [
  {key:'sn', label:'流水号', cls:'td-nw', def:true},
  {key:'code', label:'档案号', cls:'td-nw', def:true},
  {key:'year', label:'年度', cls:'td-nw', def:true},
  {key:'title', label:'文件标题', cls:'', def:true},
  {key:'secLv', label:'保密等级', cls:'td-nw', def:true},
  {key:'copies', label:'实体份数', cls:'td-c', def:false},
  {key:'cat1', label:'一级类目', cls:'td-nw', def:true},
  {key:'cat2', label:'二级类目', cls:'td-nw', def:true},
  {key:'respPerson', label:'责任人', cls:'', def:false},
  {key:'respDept', label:'责任部门', cls:'td-nw', def:true},
  {key:'transferPerson', label:'移交人', cls:'', def:false},
  {key:'transferDept', label:'移交部门', cls:'td-nw', def:false},
  {key:'fileDate', label:'文件日期', cls:'td-nw', def:true},
  {key:'receiveDate', label:'接收日期', cls:'td-nw', def:true},
  {key:'pages', label:'页数', cls:'td-r', def:false},
  {key:'summary', label:'档案摘要', cls:'', def:false},
  {key:'borrowStatus', label:'借阅状态', cls:'td-nw', def:true},
  {key:'preserveStatus', label:'保存状态', cls:'td-nw', def:true},
  {key:'checkResult', label:'检查结果', cls:'td-nw', def:false},
  {key:'checkTime', label:'检查时间', cls:'td-nw', def:false},
  {key:'submitter', label:'提交人', cls:'', def:false},
  {key:'submitTime', label:'提交时间', cls:'td-nw', def:false}
];

export const BUILD_DOCS: BuildDoc[] = [
  {id:'JD-2025-001',code:'DA-2025-101',name:'2025年下半年采购合同',cat:'文书档案',fileCount:8,status:'pending',createTime:'2025-07-01 09:00',note:'采购合同扫描件归档'},
  {id:'JD-2025-002',code:'DA-2025-102',name:'2025年Q3财务凭证',cat:'会计档案',fileCount:15,status:'pending',createTime:'2025-07-02 10:30',note:'Q3财务凭证汇总'},
  {id:'JD-2025-003',code:'DA-2025-103',name:'2025年设备维修记录',cat:'科技档案',fileCount:5,status:'pending',createTime:'2025-07-03 14:00',note:'设备维修档案'},
  {id:'JD-2025-004',code:'DA-2025-104',name:'2025年新员工培训材料',cat:'人事档案',fileCount:12,status:'uploaded',createTime:'2025-07-01 08:00',note:'新员工入职培训'},
  {id:'JD-2025-005',code:'DA-2025-105',name:'2025年安全生产检查报告',cat:'文书档案',fileCount:6,status:'uploaded',createTime:'2025-06-28 16:00',note:'安全生产检查文件'}
];

export let NEXT_JD = 6;

export const PRE_ARCHIVE: PreArchive[] = [
  {sn:'PA-2025-001',source:'OA系统',title:'2025年6月采购合同扫描件',year:'2025',fileDate:'2025-06-28',cat1:'文书档案',cat2:'合同协议',copies:2,submitter:'周明',submitDept:'采购部',receiveDate:'2025-06-28',status:'pending',submitTime:'2025-06-28 14:30',updateTime:'2025-06-28 14:30',files:[{name:'采购合同-供应商A.pdf',summary:'与供应商A签订的年度采购框架合同',type:'PDF'},{name:'合同附件清单.xlsx',summary:'合同附件明细清单',type:'XLSX'}]},
  {sn:'PA-2025-002',source:'财务系统',title:'2025年Q2财务报销凭证',year:'2025',fileDate:'2025-06-27',cat1:'会计档案',cat2:'会计凭证',copies:1,submitter:'李芳',submitDept:'财务部',receiveDate:'2025-06-27',status:'pending',submitTime:'2025-06-27 10:00',updateTime:'2025-06-27 10:00',files:[{name:'Q2报销凭证汇总.pdf',summary:'第二季度报销凭证汇总表',type:'PDF'},{name:'发票扫描件.zip',summary:'发票原始扫描件压缩包',type:'ZIP'}]},
  {sn:'PA-2025-003',source:'设备管理部',title:'2025年夏季设备巡检报告',year:'2025',fileDate:'2025-06-26',cat1:'科技档案',cat2:'设备档案',copies:1,submitter:'王强',submitDept:'设备管理部',receiveDate:'2025-06-26',status:'pending',submitTime:'2025-06-26 16:00',updateTime:'2025-06-26 16:00',files:[{name:'设备巡检报告-夏季.docx',summary:'夏季设备巡检完整报告',type:'DOCX'},{name:'设备状态记录表.xlsx',summary:'各设备运行状态记录',type:'XLSX'}]},
  {sn:'PA-2025-004',source:'HR系统',title:'2025年新员工入职档案包',year:'2025',fileDate:'2025-06-25',cat1:'人事档案',cat2:'人事管理',copies:1,submitter:'孙丽',submitDept:'人力资源部',receiveDate:'2025-06-25',status:'done',submitTime:'2025-06-25 09:30',updateTime:'2025-06-28 08:00',files:[{name:'新员工信息汇总.pdf',summary:'上半年新入职员工信息汇总',type:'PDF'},{name:'劳动合同模板.docx',summary:'标准劳动合同模板',type:'DOCX'}]},
  {sn:'PA-2025-005',source:'品牌部',title:'2025年上半年获奖及荣誉材料',year:'2025',fileDate:'2025-06-24',cat1:'文书档案',cat2:'行政管理类',copies:3,submitter:'陈敏',submitDept:'品牌部',receiveDate:'2025-06-24',status:'done',submitTime:'2025-06-24 11:00',updateTime:'2025-06-27 17:00',files:[{name:'荣誉证书扫描件汇总.pdf',summary:'各类荣誉证书高清扫描件',type:'PDF'}]},
  {sn:'PA-2025-006',source:'OA系统',title:'2025年安全培训材料汇编',year:'2025',fileDate:'2025-06-20',cat1:'文书档案',cat2:'教育培训类',copies:2,submitter:'赵刚',submitDept:'安全管理部',receiveDate:'2025-06-20',status:'reject',submitTime:'2025-06-20 15:00',updateTime:'2025-06-21 10:00',files:[{name:'安全培训课件.pptx',summary:'安全生产培训课件',type:'PPT'},{name:'培训签到表.pdf',summary:'参训人员签到记录',type:'PDF'}]}
];

export const CASE_FILES: CaseFile[] = [
  {sn:'AJ-2025-001',fonds:'XX集团',fondsNo:'Z001',whName:'主档案库房',whNo:'KF-001',code:'AJ-2025-001',name:'2025年度党群工作文件汇编',secLv:'内部',desc:'包含2025年度党群工作相关文件、会议纪要、活动记录',box:'HX-A03-0012',submitter:'张立',submitTime:'2025-03-15 09:00',updateTime:'2025-06-20 14:00',archives:[{seq:1,code:'DA-2025-001',title:'2025年度党群工作文件汇编',cat1:'文书档案',cat2:'党群工作类',year:'2025',respPerson:'张立',respDept:'党群工作部',pages:156,summary:'党群工作年度文件汇总',uuid:'a1b2c3'}]},
  {sn:'AJ-2025-002',fonds:'XX集团',fondsNo:'Z001',whName:'主档案库房',whNo:'KF-001',code:'AJ-2025-002',name:'2025年Q1行政发文汇编',secLv:'公开',desc:'第一季度行政发文汇总，含通知、通报等',box:'HX-B01-0023',submitter:'张立',submitTime:'2025-04-02 10:00',updateTime:'2025-04-02 10:00',archives:[{seq:1,code:'DA-2025-002',title:'2025年Q1行政发文',cat1:'文书档案',cat2:'行政管理类',year:'2025',respPerson:'张立',respDept:'总经理办公室',pages:88,summary:'行政发文汇总',uuid:'d4e5f6'}]},
  {sn:'AJ-2025-003',fonds:'XX集团',fondsNo:'Z001',whName:'备用档案库房',whNo:'KF-002',code:'AJ-2025-003',name:'办公楼改扩建项目档案',secLv:'内部',desc:'办公楼改扩建全套档案',box:'HX-A02-0018',submitter:'王强',submitTime:'2025-05-20 15:00',updateTime:'2025-06-25 11:00',archives:[{seq:1,code:'DA-2025-003',title:'改扩建项目档案',cat1:'科技档案',cat2:'基建档案',year:'2025',respPerson:'王强',respDept:'工程管理部',pages:420,summary:'改扩建全套',uuid:'g7h8i9'}]},
  {sn:'AJ-2025-004',fonds:'XX集团',fondsNo:'Z001',whName:'财务档案专用库房',whNo:'KF-003',code:'AJ-2025-004',name:'2025年Q2财务凭证',secLv:'机密',desc:'Q2财务凭证汇总',box:'HX-C01-0005',submitter:'李芳',submitTime:'2025-06-10 08:00',updateTime:'2025-06-10 08:00',archives:[{seq:1,code:'DA-2025-004',title:'Q2财务凭证',cat1:'会计档案',cat2:'会计凭证',year:'2025',respPerson:'李芳',respDept:'财务部',pages:280,summary:'凭证汇总',uuid:'j0k1l2'}]},
  {sn:'AJ-2025-005',fonds:'XX集团',fondsNo:'Z001',whName:'主档案库房',whNo:'KF-001',code:'AJ-2025-005',name:'2025年下半年供应商合同',secLv:'内部',desc:'下半年供应商合同汇编',box:'-',submitter:'周明',submitTime:'2025-07-01 09:00',updateTime:'2025-07-01 09:00',archives:[]}
];

export let NEXT_AJ = 6;

export const BORROW_APPLY: BorrowApply[] = [
  {sn:'JY-2026-001',flowStatus:'审批中',borrower:'张三',applyDate:'2026-06-28',returnDate:'2026-07-15',type:'内部借阅',ano:'DA-2025-001',title:'2025年度党群工作文件汇编',secLv:'内部',archiveType:'电子档案',approvalId:'AP-004'},
  {sn:'JY-2026-002',flowStatus:'已完成',borrower:'李四',applyDate:'2026-06-20',returnDate:'2026-07-05',type:'外部借阅',ano:'DA-2025-004',title:'2025年3月会计凭证',secLv:'机密',archiveType:'实物档案',returnStatus:'returned',returnTime:'2026-07-03',approvalId:'AP-001'},
  {sn:'JY-2026-003',flowStatus:'审批中',borrower:'王五',applyDate:'2026-06-25',returnDate:'2026-07-10',type:'内部借阅',ano:'DA-2025-003',title:'办公楼改扩建项目档案',secLv:'内部',archiveType:'电子档案',approvalId:'AP-002'},
  {sn:'JY-2026-004',flowStatus:'已完成',borrower:'陈敏',applyDate:'2026-06-15',returnDate:'2026-06-30',type:'内部借阅',ano:'DA-2025-006',title:'供应商合同汇编',secLv:'内部',archiveType:'电子档案',approvalId:'AP-003',returnStatus:'pending'},
  {sn:'JY-2026-005',flowStatus:'驳回',borrower:'周明',applyDate:'2026-06-10',returnDate:'2026-06-25',type:'外部借阅',ano:'DA-2025-005',title:'2024年度人事任免文件',secLv:'机密',archiveType:'实物档案'},
  {sn:'JY-2026-006',flowStatus:'已完成',borrower:'赵刚',applyDate:'2026-07-01',returnDate:'2026-07-20',type:'内部借阅',ano:'DA-2025-002',title:'2025年第一季度行政发文',secLv:'公开',archiveType:'电子档案',returnStatus:'pending'},
  {sn:'JY-2026-007',flowStatus:'审批中',borrower:'张立',applyDate:'2026-07-05',returnDate:'2026-07-25',type:'内部借阅',ano:'DA-2025-006',title:'供应商合同汇编',secLv:'内部',archiveType:'电子档案'},
];

export const RECEIVE_ARCHIVES: ReceiveArchive[] = [
  {sn:'JS-2025-001',archDate:'2025-06-28',code:'DA-2025-201',secLv:'内部',respPerson:'张立',respDept:'档案管理部',fondsNo:'Z001',fondsName:'XX集团全宗',title:'2025年上半年采购合同汇总',year:'2025',fileDate:'2025-06-15',cat1:'文书档案',cat2:'合同协议',copies:2,status:'pending',submitter:'管理员',submitTime:'2025-06-28 09:30',updateTime:'2025-06-28 09:30',files:[{name:'采购合同汇总.pdf',summary:'上半年采购合同汇总文档',type:'PDF'},{name:'合同清单.xlsx',summary:'合同明细清单',type:'XLSX'}]},
  {sn:'JS-2025-002',archDate:'2025-06-27',code:'DA-2025-202',secLv:'机密',respPerson:'李芳',respDept:'财务部',fondsNo:'Z001',fondsName:'XX集团全宗',title:'2025年Q2财务凭证汇总',year:'2025',fileDate:'2025-06-20',cat1:'会计档案',cat2:'会计凭证',copies:1,status:'pending',submitter:'管理员',submitTime:'2025-06-27 14:00',updateTime:'2025-06-27 14:00',files:[{name:'Q2凭证1-50号.pdf',summary:'凭证扫描件第1-50号',type:'PDF'},{name:'Q2凭证51-100号.pdf',summary:'凭证扫描件第51-100号',type:'PDF'}]},
  {sn:'JS-2025-003',archDate:'2025-06-26',code:'DA-2025-203',secLv:'内部',respPerson:'王强',respDept:'工程管理部',fondsNo:'Z001',fondsName:'XX集团全宗',title:'夏季设备巡检整改报告',year:'2025',fileDate:'2025-06-10',cat1:'科技档案',cat2:'设备档案',copies:1,status:'done',submitter:'管理员',submitTime:'2025-06-26 10:15',updateTime:'2025-06-26 10:15',files:[{name:'巡检整改报告.docx',summary:'设备巡检整改详细报告',type:'DOCX'}]},
  {sn:'JS-2025-004',archDate:'2025-06-25',code:'DA-2025-204',secLv:'公开',respPerson:'孙丽',respDept:'人力资源部',fondsNo:'Z001',fondsName:'XX集团全宗',title:'2025年新员工入职培训材料',year:'2025',fileDate:'2025-06-05',cat1:'人事档案',cat2:'培训材料',copies:3,status:'done',submitter:'管理员',submitTime:'2025-06-25 16:00',updateTime:'2025-06-28 08:00',files:[{name:'培训课件.pptx',summary:'新员工培训课件',type:'PPT'},{name:'培训手册.pdf',summary:'员工手册电子版',type:'PDF'}]},
  {sn:'JS-2025-005',archDate:'2025-06-20',code:'DA-2025-205',secLv:'内部',respPerson:'赵刚',respDept:'安全管理部',fondsNo:'Z001',fondsName:'XX集团全宗',title:'2025年安全生产检查报告',year:'2025',fileDate:'2025-06-01',cat1:'文书档案',cat2:'安全类',copies:2,status:'pending',submitter:'管理员',submitTime:'2025-06-20 11:00',updateTime:'2025-06-20 11:00',files:[{name:'安全报告.pdf',summary:'安全生产检查正式报告',type:'PDF'},{name:'检查记录表.xlsx',summary:'安全检查记录明细',type:'XLSX'}]}
];

export let NEXT_JS = 6;

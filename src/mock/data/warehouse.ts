import type { Warehouse, ArchiveBox, InboundOrder, OutboundOrder, ShelvingOrder, UnshelvingOrder, CompactShelf, TempHumidity, AccessLog } from '@/types/warehouse';

export const WAREHOUSES: Warehouse[] = [
  {sn:'AK-2025-001',code:'KF-001',name:'主档案库房',fonds:'XX集团',fondsNo:'Z001',company:'XX集团有限公司',area:200,addr:'办公楼B1层',submitter:'管理员',submitTime:'2025-01-15 09:00',updateTime:'2025-06-28 10:00'},
  {sn:'AK-2025-002',code:'KF-002',name:'备用档案库房',fonds:'XX集团',fondsNo:'Z001',company:'XX集团有限公司',area:150,addr:'办公楼B2层',submitter:'管理员',submitTime:'2025-02-20 14:00',updateTime:'2025-06-20 08:00'},
  {sn:'AK-2025-003',code:'KF-003',name:'财务档案专用库房',fonds:'XX集团',fondsNo:'Z001',company:'XX集团有限公司',area:80,addr:'财务部3层',submitter:'李芳',submitTime:'2025-03-10 10:00',updateTime:'2025-06-15 16:00'},
  {sn:'AK-2025-004',code:'KF-004',name:'科技档案库房',fonds:'XX集团',fondsNo:'Z001',company:'XX科技有限公司',area:120,addr:'科技楼1层',submitter:'王强',submitTime:'2025-04-05 11:00',updateTime:'2025-06-10 09:00'},
  {sn:'AK-2025-005',code:'KF-005',name:'历史档案库房',fonds:'XX集团',fondsNo:'Z001',company:'XX制造有限公司',area:180,addr:'档案楼2层',submitter:'管理员',submitTime:'2025-05-01 08:00',updateTime:'2025-06-28 14:00'}
];

export const ARCHIVE_BOXES: ArchiveBox[] = [
  {sn:'DH-2025-001',code:'HX-A03-0012',barcode:'BC-20250001',spec:'标准盒(30册)',fondsNo:'Z001',fondsName:'XX集团',company:'XX集团有限公司',dept:'档案管理部',startCase:'AJ-2025-001',endCase:'AJ-2025-030',packer:'赵刚',packDate:'2025-06-28',checker:'张立',checkTime:'2025-06-29',inWH:'主档案库房',cabinet:'A区-03排',submitter:'管理员',submitTime:'2025-06-28 14:00',updateTime:'2025-06-29 09:00',archives:[{caseNo:'DA-2025-001',caseDesc:'2025年度党群工作文件汇编',caseName:'2025年度党群工作文件汇编',secLv:'文书档案'},{caseNo:'DA-2025-005',caseDesc:'2024年度人事任免文件',caseName:'2024年度人事任免文件',secLv:'人事档案'}]},
  {sn:'DH-2025-002',code:'HX-B01-0023',barcode:'BC-20250002',spec:'标准盒(30册)',fondsNo:'Z001',fondsName:'XX集团',company:'XX集团有限公司',dept:'总经理办公室',startCase:'AJ-2025-031',endCase:'AJ-2025-060',packer:'赵刚',packDate:'2025-06-27',checker:'张立',checkTime:'2025-06-28',inWH:'主档案库房',cabinet:'B区-01排',submitter:'管理员',submitTime:'2025-06-27 10:00',updateTime:'2025-06-28 08:00',archives:[{caseNo:'DA-2025-002',caseDesc:'2025年Q1行政发文',caseName:'2025年Q1行政发文',secLv:'文书档案'}]},
  {sn:'DH-2025-003',code:'HX-A02-0018',barcode:'BC-20250003',spec:'标准盒(30册)',fondsNo:'Z001',fondsName:'XX集团',company:'XX集团有限公司',dept:'工程管理部',startCase:'AJ-2025-061',endCase:'AJ-2025-090',packer:'王强',packDate:'2025-06-26',checker:'赵刚',checkTime:'2025-06-27',inWH:'备用档案库房',cabinet:'A区-02排',submitter:'管理员',submitTime:'2025-06-26 15:00',updateTime:'2025-06-27 10:00',archives:[{caseNo:'DA-2025-003',caseDesc:'办公楼改扩建项目档案',caseName:'办公楼改扩建项目档案',secLv:'科技档案'}]},
  {sn:'DH-2025-004',code:'HX-C01-0005',barcode:'BC-20250004',spec:'小号盒(20册)',fondsNo:'Z001',fondsName:'XX集团',company:'XX集团有限公司',dept:'财务部',startCase:'AJ-2025-091',endCase:'AJ-2025-110',packer:'李芳',packDate:'2025-06-20',checker:'张立',checkTime:'2025-06-21',inWH:'财务档案专用库房',cabinet:'C区-01排',submitter:'管理员',submitTime:'2025-06-20 11:00',updateTime:'2025-06-21 09:00',archives:[{caseNo:'DA-2025-004',caseDesc:'2025年3月会计凭证',caseName:'2025年3月会计凭证',secLv:'会计档案'}]},
  {sn:'DH-2025-005',code:'HX-D01-0001',barcode:'BC-20250005',spec:'大号盒(40册)',fondsNo:'Z001',fondsName:'XX集团',company:'XX科技有限公司',dept:'设备管理部',startCase:'AJ-2025-111',endCase:'AJ-2025-150',packer:'赵刚',packDate:'2025-06-15',checker:'王强',checkTime:'2025-06-16',inWH:'科技档案库房',cabinet:'D区-01排',submitter:'管理员',submitTime:'2025-06-15 08:00',updateTime:'2025-06-16 14:00',archives:[]}
];

export const INBOUND_ORDERS: InboundOrder[] = [
  {code:'RK-2025-0056',wh:'主档案库房',date:'2025-06-28',operator:'赵刚',reason:'档案入库上架',boxes:['HX-A03-0012']},
  {code:'RK-2025-0055',wh:'主档案库房',date:'2025-06-27',operator:'王强',reason:'设备维修档案入库',boxes:['HX-B01-0023','HX-A02-0018']},
  {code:'RK-2025-0054',wh:'科技档案库房',date:'2025-06-26',operator:'赵刚',reason:'项目档案入库',boxes:['HX-D01-0001']},
  {code:'RK-2025-0053',wh:'财务档案专用库房',date:'2025-06-22',operator:'李芳',reason:'Q2财务凭证入库',boxes:['HX-C01-0005']},
  {code:'RK-2025-0052',wh:'备用档案库房',date:'2025-06-18',operator:'赵刚',reason:'历史档案移交入库',boxes:['HX-A02-0018']},
  {code:'RK-2025-0051',wh:'主档案库房',date:'2025-06-15',operator:'王强',reason:'行政发文归档入库',boxes:['HX-B01-0023']},
];

export const OUTBOUND_ORDERS: OutboundOrder[] = [
  {code:'CK-2025-0023',wh:'主档案库房',date:'2025-06-25',operator:'赵刚',reason:'借阅出库',boxes:['HX-A03-0012','HX-B01-0023']},
  {code:'CK-2025-0022',wh:'主档案库房',date:'2025-06-20',operator:'王强',reason:'数字化扫描',boxes:['HX-A02-0018']},
  {code:'CK-2025-0021',wh:'科技档案库房',date:'2025-06-18',operator:'赵刚',reason:'鉴定审查',boxes:['HX-D01-0001']},
  {code:'CK-2025-0020',wh:'财务档案专用库房',date:'2025-06-15',operator:'李芳',reason:'审计出库',boxes:['HX-C01-0005']},
  {code:'CK-2025-0019',wh:'主档案库房',date:'2025-06-10',operator:'赵刚',reason:'年度盘点出库检查',boxes:['HX-A03-0012']},
  {code:'CK-2025-0018',wh:'备用档案库房',date:'2025-06-05',operator:'王强',reason:'历史档案数字化出库',boxes:['HX-A02-0018']},
];

export const SHELVING_ORDERS: ShelvingOrder[] = [
  {code:'SJ-2025-0012',boxCode:'HX-A03-0012',boxInfo:'HX-A03-0012',barcode:'BC-20250001',boxSpec:'标准盒(30册)',packer:'赵刚',packDate:'2025-06-28',inWH:'主档案库房',shelfCode:'MJG-A01',fromLoc:'临时存放区',toLoc:'A区-03排-05层',face:'正面',layer:'1层',column:'01栏',columnName:'历史档案区',verified:'已校验',operator:'赵刚',time:'2025-06-28 15:00'},
  {code:'SJ-2025-0011',boxCode:'HX-D01-0001',boxInfo:'HX-D01-0001',barcode:'BC-20250005',boxSpec:'大号盒(40册)',packer:'赵刚',packDate:'2025-06-15',inWH:'科技档案库房',shelfCode:'MJG-D01',fromLoc:'临时存放区',toLoc:'D区-01排-01层',face:'侧面',layer:'1层',column:'01栏',columnName:'科技档案区',verified:'已校验',operator:'赵刚',time:'2025-06-25 10:00'},
  {code:'SJ-2025-0010',boxCode:'HX-B01-0023',boxInfo:'HX-B01-0023',barcode:'BC-20250002',boxSpec:'标准盒(30册)',packer:'赵刚',packDate:'2025-06-27',inWH:'主档案库房',shelfCode:'MJG-B01',fromLoc:'A区-02排-03层',toLoc:'B区-01排-03层',face:'背面',layer:'2层',column:'03栏',columnName:'行政档案区',verified:'已校验',operator:'王强',time:'2025-06-20 09:00'},
  {code:'SJ-2025-0009',boxCode:'HX-C01-0005',boxInfo:'HX-C01-0005',barcode:'BC-20250004',boxSpec:'小号盒(20册)',packer:'李芳',packDate:'2025-06-20',inWH:'财务档案专用库房',shelfCode:'MJG-C01',fromLoc:'临时存放区',toLoc:'C区-01排-01层',face:'正面',layer:'1层',column:'01栏',columnName:'财务档案区',verified:'已校验',operator:'李芳',time:'2025-06-21 10:30'},
  {code:'SJ-2025-0008',boxCode:'HX-A02-0018',boxInfo:'HX-A02-0018',barcode:'BC-20250003',boxSpec:'标准盒(30册)',packer:'王强',packDate:'2025-06-26',inWH:'备用档案库房',shelfCode:'MJG-A02',fromLoc:'临时存放区',toLoc:'A区-02排-03层',face:'正面',layer:'2层',column:'01栏',columnName:'历史档案区',verified:'已校验',operator:'王强',time:'2025-06-18 14:00'},
];

export const UNSHELVING_ORDERS: UnshelvingOrder[] = [
  {code:'XJ-2025-0005',boxCode:'HX-A03-0012',barcode:'BC-20250001',scanCode:'BC-20250001',boxNo:'HX-A03-0012',boxSpec:'标准盒(30册)',fondsName:'XX集团',packer:'赵刚',packDate:'2025-06-28',operator:'赵刚',time:'2025-06-25 10:00',reason:'借阅出库'},
  {code:'XJ-2025-0004',boxCode:'HX-B01-0023',barcode:'BC-20250002',scanCode:'BC-20250002',boxNo:'HX-B01-0023',boxSpec:'标准盒(30册)',fondsName:'XX集团',packer:'赵刚',packDate:'2025-06-27',operator:'王强',time:'2025-06-18 14:00',reason:'数字化扫描'},
  {code:'XJ-2025-0003',boxCode:'HX-A02-0018',barcode:'BC-20250003',scanCode:'BC-20250003',boxNo:'HX-A02-0018',boxSpec:'标准盒(30册)',fondsName:'XX集团',packer:'王强',packDate:'2025-06-26',operator:'赵刚',time:'2025-06-15 09:00',reason:'鉴定审查'},
  {code:'XJ-2025-0002',boxCode:'HX-C01-0005',barcode:'BC-20250004',scanCode:'BC-20250004',boxNo:'HX-C01-0005',boxSpec:'小号盒(20册)',fondsName:'XX集团',packer:'李芳',packDate:'2025-06-20',operator:'李芳',time:'2025-06-12 16:00',reason:'审计检查出库'},
  {code:'XJ-2025-0001',boxCode:'HX-D01-0001',barcode:'BC-20250005',scanCode:'BC-20250005',boxNo:'HX-D01-0001',boxSpec:'大号盒(40册)',fondsName:'XX科技',packer:'赵刚',packDate:'2025-06-15',operator:'王强',time:'2025-06-08 11:00',reason:'设备档案鉴定'},
];

export const COMPACT_SHELVES: CompactShelf[] = [
  {code:'MJG-A01',wh:'主档案库房',face:'正面',layer:'1层',column:'01栏',columnName:'历史档案区',occupied:'是'},
  {code:'MJG-A02',wh:'主档案库房',face:'正面',layer:'2层',column:'01栏',columnName:'历史档案区',occupied:'是'},
  {code:'MJG-B01',wh:'主档案库房',face:'背面',layer:'1层',column:'03栏',columnName:'行政档案区',occupied:'否'},
  {code:'MJG-C01',wh:'财务档案专用库房',face:'正面',layer:'1层',column:'01栏',columnName:'财务档案区',occupied:'是'},
  {code:'MJG-D01',wh:'科技档案库房',face:'侧面',layer:'1层',column:'01栏',columnName:'科技档案区',occupied:'否'},
];

export const TEMP_HUMIDITY: TempHumidity[] = [
  {time:'2025-06-28 09:00',wh:'主档案库房',temp:22.5,hum:45,recorder:'赵刚'},
  {time:'2025-06-28 09:00',wh:'备用档案库房',temp:23.1,hum:48,recorder:'赵刚'},
  {time:'2025-06-28 09:00',wh:'财务档案专用库房',temp:21.8,hum:42,recorder:'赵刚'},
  {time:'2025-06-27 09:00',wh:'主档案库房',temp:25.5,hum:58,recorder:'赵刚'},
  {time:'2025-06-27 09:00',wh:'科技档案库房',temp:19.0,hum:35,recorder:'王强'}
];

export const ACCESS_LOGS: AccessLog[] = [
  {applicant:'赵刚',dept:'档案管理部',type:'进入',applyTime:'2025-07-01 09:00',wh:'主档案库房',reason:'档案入库上架'},
  {applicant:'李芳',dept:'财务部',type:'进入',applyTime:'2025-06-28 14:00',wh:'财务档案专用库房',reason:'查阅会计凭证'},
  {applicant:'王强',dept:'工程管理部',type:'进入',applyTime:'2025-06-25 08:30',wh:'主档案库房',reason:'提取基建档案'},
  {applicant:'赵刚',dept:'档案管理部',type:'进入',applyTime:'2025-06-20 09:00',wh:'主档案库房',reason:'日常巡检'},
  {applicant:'陈敏',dept:'品牌部',type:'进入',applyTime:'2025-06-18 16:00',wh:'备用档案库房',reason:'查阅活动照片'},
];

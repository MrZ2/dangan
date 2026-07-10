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
  {sn:'RK-2025-001',code:'RK-2025-0056',boxCode:'HX-A03-0012',barcode:'BC-20250001',fondsName:'XX集团',startCase:'AJ-2025-001',endCase:'AJ-2025-030',packer:'赵刚',packDate:'2025-06-28',checker:'张立',checkTime:'2025-06-29',operator:'赵刚',inTime:'2025-06-28 14:30',wh:'主档案库房',loc:'A区-03排-05层',status:'已完成'},
  {sn:'RK-2025-002',code:'RK-2025-0055',boxCode:'HX-B01-0023',barcode:'BC-20250002',fondsName:'XX集团',startCase:'AJ-2025-031',endCase:'AJ-2025-060',packer:'赵刚',packDate:'2025-06-27',checker:'张立',checkTime:'2025-06-28',operator:'赵刚',inTime:'2025-06-27 10:15',wh:'主档案库房',loc:'B区-01排-03层',status:'已完成'},
  {sn:'RK-2025-003',code:'RK-2025-0054',boxCode:'HX-A02-0018',barcode:'BC-20250003',fondsName:'XX集团',startCase:'AJ-2025-061',endCase:'AJ-2025-090',packer:'王强',packDate:'2025-06-26',checker:'赵刚',checkTime:'2025-06-27',operator:'王强',inTime:'2025-06-26 16:00',wh:'备用档案库房',loc:'A区-02排-07层',status:'已完成'},
  {sn:'RK-2025-004',code:'RK-2025-0053',boxCode:'HX-D01-0001',barcode:'BC-20250005',fondsName:'XX集团',startCase:'AJ-2025-111',endCase:'AJ-2025-150',packer:'赵刚',packDate:'2025-06-15',checker:'王强',checkTime:'2025-06-16',operator:'赵刚',inTime:'2025-06-25 09:45',wh:'科技档案库房',loc:'D区-01排-01层',status:'已完成'},
  {sn:'RK-2025-005',code:'RK-2025-0052',boxCode:'HX-C01-0005',barcode:'BC-20250004',fondsName:'XX集团',startCase:'AJ-2025-091',endCase:'AJ-2025-110',packer:'李芳',packDate:'2025-06-20',checker:'张立',checkTime:'2025-06-21',operator:'李芳',inTime:'2025-06-20 11:00',wh:'财务档案专用库房',loc:'C区-01排-01层',status:'已完成'}
];

export const OUTBOUND_ORDERS: OutboundOrder[] = [
  {code:'CK-2025-0023',borrowId:'BR-2025-0338',boxCode:'HX-A03-0012',count:3,operator:'赵刚',time:'2025-06-25 10:30',purpose:'借阅出库',status:'已完成'},
  {code:'CK-2025-0022',borrowId:'BR-2025-0335',boxCode:'HX-B01-0023',count:5,operator:'赵刚',time:'2025-06-20 14:00',purpose:'借阅出库',status:'已完成'},
  {code:'CK-2025-0021',borrowId:'-',boxCode:'HX-A02-0018',count:2,operator:'王强',time:'2025-06-18 09:15',purpose:'鉴定审查',status:'已完成'},
  {code:'CK-2025-0020',borrowId:'BR-2025-0328',boxCode:'HX-C01-0005',count:1,operator:'李芳',time:'2025-06-15 16:00',purpose:'借阅出库',status:'已完成'},
  {code:'CK-2025-0019',borrowId:'-',boxCode:'HX-D01-0001',count:4,operator:'赵刚',time:'2025-06-10 08:30',purpose:'数字化扫描',status:'已完成'}
];

export const SHELVING_ORDERS: ShelvingOrder[] = [
  {code:'SJ-2025-0012',boxCode:'HX-A03-0012',fromLoc:'临时存放区',toLoc:'A区-03排-05层',operator:'赵刚',time:'2025-06-28 15:00'},
  {code:'SJ-2025-0011',boxCode:'HX-D01-0001',fromLoc:'临时存放区',toLoc:'D区-01排-01层',operator:'赵刚',time:'2025-06-25 10:00'},
  {code:'SJ-2025-0010',boxCode:'HX-B01-0023',fromLoc:'A区-02排-03层',toLoc:'B区-01排-03层',operator:'王强',time:'2025-06-20 09:00'},
  {code:'SJ-2025-0009',boxCode:'HX-C01-0005',fromLoc:'临时存放区',toLoc:'C区-01排-01层',operator:'李芳',time:'2025-06-15 14:00'},
  {code:'SJ-2025-0008',boxCode:'HX-A02-0018',fromLoc:'-',toLoc:'A区-02排-07层',operator:'赵刚',time:'2025-06-10 11:00'}
];

export const UNSHELVING_ORDERS: UnshelvingOrder[] = [
  {code:'XJ-2025-0005',boxCode:'HX-A03-0012',loc:'A区-03排-05层',reason:'借阅出库',operator:'赵刚',time:'2025-06-25 10:00'},
  {code:'XJ-2025-0004',boxCode:'HX-B01-0023',loc:'B区-01排-03层',reason:'数字化扫描',operator:'王强',time:'2025-06-18 14:00'},
  {code:'XJ-2025-0003',boxCode:'HX-A02-0018',loc:'A区-02排-07层',reason:'鉴定审查',operator:'赵刚',time:'2025-06-15 09:00'},
  {code:'XJ-2025-0002',boxCode:'HX-C01-0005',loc:'C区-01排-01层',reason:'借阅出库',operator:'李芳',time:'2025-06-10 16:00'},
  {code:'XJ-2025-0001',boxCode:'HX-D01-0001',loc:'D区-01排-01层',reason:'库房调整',operator:'赵刚',time:'2025-06-05 08:00'}
];

export const COMPACT_SHELVES: CompactShelf[] = [
  {code:'MJG-A01',wh:'主档案库房',loc:'A区',spec:'10列×6层',cap:240,used:185},
  {code:'MJG-A02',wh:'主档案库房',loc:'A区',spec:'10列×6层',cap:240,used:210},
  {code:'MJG-B01',wh:'主档案库房',loc:'B区',spec:'8列×6层',cap:192,used:192},
  {code:'MJG-C01',wh:'财务档案专用库房',loc:'C区',spec:'6列×5层',cap:120,used:95},
  {code:'MJG-D01',wh:'科技档案库房',loc:'D区',spec:'8列×5层',cap:160,used:60}
];

export const TEMP_HUMIDITY: TempHumidity[] = [
  {time:'2025-06-28 09:00',wh:'主档案库房',temp:22.5,hum:45,status:'正常',recorder:'赵刚'},
  {time:'2025-06-28 09:00',wh:'备用档案库房',temp:23.1,hum:48,status:'正常',recorder:'赵刚'},
  {time:'2025-06-28 09:00',wh:'财务档案专用库房',temp:21.8,hum:42,status:'正常',recorder:'赵刚'},
  {time:'2025-06-27 09:00',wh:'主档案库房',temp:25.5,hum:58,status:'偏高',recorder:'赵刚'},
  {time:'2025-06-27 09:00',wh:'科技档案库房',temp:19.0,hum:35,status:'偏低',recorder:'王强'}
];

export const ACCESS_LOGS: AccessLog[] = [
  {time:'2025-06-28 14:30',person:'赵刚',dept:'档案管理部',type:'进入',reason:'档案入库上架',wh:'主档案库房',status:'已离开'},
  {time:'2025-06-28 14:00',person:'李芳',dept:'财务部',type:'进入',reason:'查阅会计档案',wh:'财务档案专用库房',status:'已离开'},
  {time:'2025-06-28 10:00',person:'王强',dept:'工程管理部',type:'进入',reason:'提取基建档案',wh:'主档案库房',status:'已离开'},
  {time:'2025-06-28 09:00',person:'赵刚',dept:'档案管理部',type:'进入',reason:'日常巡检',wh:'主档案库房',status:'库房中'},
  {time:'2025-06-27 16:00',person:'陈敏',dept:'品牌部',type:'进入',reason:'查阅活动照片',wh:'备用档案库房',status:'已离开'}
];

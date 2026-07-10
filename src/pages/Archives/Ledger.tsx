import React, { useState, useMemo } from 'react';
import {
  Table, Button, Space, Tag, Input, Select, Drawer, Form,
  Descriptions, Modal, Popconfirm, message, Tooltip, Dropdown, Checkbox,
  Upload, Steps, Radio,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined, SearchOutlined, ExportOutlined, ImportOutlined,
  SettingOutlined, EyeOutlined, EditOutlined, DeleteOutlined,
  BookOutlined, DownloadOutlined, UploadOutlined, InboxOutlined,
} from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useConfigStore } from '@/store/useConfigStore';
import type { ArchiveLedger } from '@/types/archive';
import type { Category } from '@/types/config';
import { LEDGER_COLS } from '@/mock/data/ledger';
import * as XLSX from 'xlsx';

const { Option } = Select;

const secLevelColors: Record<string, string> = {
  '公开': 'green',
  '内部': 'orange',
  '秘密': 'gold',
  '机密': 'red',
  '绝密': 'magenta',
};

const LedgerPage: React.FC = () => {
  const store = useArchiveStore();
  const { ledger, addLedgerItem, updateLedgerItem, deleteLedgerItem, getNextSn, getNextCode } = store;
  const configStore = useConfigStore();
  const categories = configStore.categories as Category[];

  // Build cat1 options (level 1) and cat1→cat2 map
  const cat1Options = categories.filter(c => c.level === 1);
  const cat2Map = new Map<string, Category[]>();
  categories.filter(c => c.level === 2).forEach(c => {
    if (!cat2Map.has(c.parent)) cat2Map.set(c.parent, []);
    cat2Map.get(c.parent)!.push(c);
  });

  // UI state
  const [searchText, setSearchText] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [showSearchPanel, setShowSearchPanel] = useState(false);
  const [visibleCols, setVisibleCols] = useState<string[]>(
    LEDGER_COLS.filter((c) => c.def).map((c) => c.key)
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [borrowDrawerOpen, setBorrowDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ArchiveLedger | null>(null);
  const [detailItem, setDetailItem] = useState<ArchiveLedger | null>(null);
  const [borrowItem, setBorrowItem] = useState<ArchiveLedger | null>(null);
  // Import state
  const [showImportDrawer, setShowImportDrawer] = useState(false);
  const [importStep, setImportStep] = useState(0);
  const [importMode, setImportMode] = useState<'add' | 'update'>('add');
  const [importData, setImportData] = useState<any[]>([]);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [form] = Form.useForm();
  const watchedCat1 = Form.useWatch('cat1', form);

  // Filter data
  const filteredData = useMemo(() => {
    return ledger.filter((item) => {
      const matchSearch = !searchText || item.title.includes(searchText) || item.code.includes(searchText) || item.sn.includes(searchText);
      const matchFilters = Object.entries(filters).every(([key, val]) => {
        if (!val) return true;
        return String((item as any)[key] || '').includes(val);
      });
      return matchSearch && matchFilters;
    });
  }, [ledger, searchText, filters]);

  // Columns
  const columns: ColumnsType<ArchiveLedger> = useMemo(() => {
    const colMap: Record<string, any> = {
      sn: { title: '流水号', dataIndex: 'sn', width: 130, ellipsis: true },
      code: { title: '档案号', dataIndex: 'code', width: 120, ellipsis: true },
      year: { title: '年度', dataIndex: 'year', width: 70 },
      title: { title: '文件标题', dataIndex: 'title', width: 220, ellipsis: true },
      secLv: {
        title: '保密等级', dataIndex: 'secLv', width: 90,
        render: (v: string) => <Tag color={secLevelColors[v] || 'default'}>{v}</Tag>,
      },
      copies: { title: '份数', dataIndex: 'copies', width: 60, align: 'center' as const },
      cat1: { title: '一级类目', dataIndex: 'cat1', width: 90, ellipsis: true },
      cat2: { title: '二级类目', dataIndex: 'cat2', width: 100, ellipsis: true },
      respPerson: { title: '责任人', dataIndex: 'respPerson', width: 80 },
      respDept: { title: '责任部门', dataIndex: 'respDept', width: 110, ellipsis: true },
      transferPerson: { title: '移交人', dataIndex: 'transferPerson', width: 80 },
      transferDept: { title: '移交部门', dataIndex: 'transferDept', width: 110, ellipsis: true },
      fileDate: { title: '文件日期', dataIndex: 'fileDate', width: 100 },
      receiveDate: { title: '接收日期', dataIndex: 'receiveDate', width: 100 },
      pages: { title: '页数', dataIndex: 'pages', width: 60, align: 'right' as const },
      summary: { title: '摘要', dataIndex: 'summary', width: 160, ellipsis: true },
      borrowStatus: {
        title: '借阅状态', dataIndex: 'borrowStatus', width: 90,
        render: (v: string) => (
          <Tag color={v === '在库' ? 'green' : 'orange'}>{v}</Tag>
        ),
      },
      preserveStatus: { title: '保存状态', dataIndex: 'preserveStatus', width: 90 },
      checkResult: { title: '检查结果', dataIndex: 'checkResult', width: 90 },
      checkTime: { title: '检查时间', dataIndex: 'checkTime', width: 100 },
      submitter: { title: '提交人', dataIndex: 'submitter', width: 80 },
      submitTime: { title: '提交时间', dataIndex: 'submitTime', width: 150 },
    };

    const visible: any[] = visibleCols.map((key) => colMap[key]).filter(Boolean);

    // Actions column
    visible.push({
      title: '操作',
      key: 'actions',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: ArchiveLedger) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailDrawerOpen(true); }}>
            详情
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingItem(record); form.setFieldsValue(record); setDrawerOpen(true); }}>
            编辑
          </Button>
          <Button type="link" size="small" icon={<BookOutlined />}
            onClick={() => { setBorrowItem(record); setBorrowDrawerOpen(true); }}>
            借阅
          </Button>
          <Popconfirm title="确定删除此档案?" onConfirm={() => { deleteLedgerItem(record.sn); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    });

    return visible;
  }, [visibleCols, deleteLedgerItem, form]);

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingItem) {
        updateLedgerItem(editingItem.sn, values);
        message.success('更新成功');
      } else {
        const newItem: ArchiveLedger = {
          ...values,
          sn: getNextSn(),
          code: getNextCode(),
          submitter: '管理员',
          submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
          borrowStatus: '在库',
          borrower: '-',
          preserveStatus: '正常',
          destroyTime: '-',
          checkResult: '合格',
          checkTime: new Date().toLocaleDateString('zh-CN'),
          files: [],
        };
        addLedgerItem(newItem);
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingItem(null);
    });
  };

  // ---- Import helpers ----
  const templateHeaders = ['档案号', '文件标题', '年度', '保密等级', '一级类目', '二级类目', '责任人', '责任部门', '移交人', '移交部门', '文件日期', '接收日期', '页数', '档案摘要', '所属全宗', '所在库房'];

  const downloadTemplate = () => {
    const csv = '\uFEFF' + templateHeaders.join(',') + '\n' +
      'DA-2025-007,示例文件标题,2025,内部,文书档案,行政管理类,张立,总经理办公室,王芳,总经理办公室,2025-07-01,2025-07-05,100,这是示例摘要,XX集团全宗,主档案库房';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = '档案导入模板.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileParse = (file: File) => {
    setImportFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<any>(sheet, { defval: '' });
        if (json.length === 0) { message.warning('文件中无数据'); return; }
        setImportData(json);
        setImportStep(1);
        message.success(`解析成功，共 ${json.length} 条数据`);
      } catch (err) {
        message.error('文件解析失败，请确认格式正确');
      }
    };
    reader.readAsArrayBuffer(file);
    return false; // Prevent upload
  };

  const doImport = () => {
    if (importData.length === 0) { message.warning('无数据可导入'); return; }
    let count = 0;
    if (importMode === 'add') {
      importData.forEach((row: any) => {
        const sn = getNextSn();
        const code = row['档案号'] || getNextCode();
        addLedgerItem({
          sn, code,
          title: row['文件标题'] || '', year: String(row['年度'] || '2025'),
          secLv: row['保密等级'] || '内部', copies: parseInt(row['份数']) || 1,
          cat1: row['一级类目'] || '', cat2: row['二级类目'] || '',
          respPerson: row['责任人'] || '', respDept: row['责任部门'] || '',
          transferPerson: row['移交人'] || '', transferDept: row['移交部门'] || '',
          fileDate: row['文件日期'] || '', receiveDate: row['接收日期'] || '',
          pages: parseInt(row['页数']) || 0, summary: row['档案摘要'] || '',
          fondsNo: '', fondsName: row['所属全宗'] || '',
          whName: row['所在库房'] || '', whNo: '', caseNo: '', caseName: '', seqNo: '',
          borrowStatus: '在库', borrower: '-', preserveStatus: '正常', destroyTime: '-',
          checkResult: '合格', checkTime: new Date().toLocaleDateString('zh-CN'),
          submitter: '管理员', submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'), files: [],
        } as ArchiveLedger);
        count++;
      });
    } else {
      importData.forEach((row: any) => {
        const code = row['档案号'];
        if (!code) return;
        const existing = ledger.find(l => l.code === code);
        if (existing) {
          updateLedgerItem(existing.sn, {
            title: row['文件标题'] || existing.title,
            year: String(row['年度'] || existing.year),
            secLv: row['保密等级'] || existing.secLv,
            cat1: row['一级类目'] || existing.cat1,
            cat2: row['二级类目'] || existing.cat2,
            respPerson: row['责任人'] || existing.respPerson,
            respDept: row['责任部门'] || existing.respDept,
            fileDate: row['文件日期'] || existing.fileDate,
            summary: row['档案摘要'] || existing.summary,
          });
          count++;
        }
      });
    }
    message.success(`成功导入 ${count} 条记录`);
    setShowImportDrawer(false);
    setImportData([]);
    setImportFile(null);
  };

  const importColumns = templateHeaders.map(h => ({ title: h, dataIndex: h, width: 100, ellipsis: true }));

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingItem(null); form.resetFields(); setDrawerOpen(true); }}>
            新建档案
          </Button>
          <Button icon={<ImportOutlined />} onClick={() => { setImportStep(0); setImportMode('add'); setImportData([]); setImportFile(null); setShowImportDrawer(true); }}>导入</Button>
          <Button icon={<ExportOutlined />}>导出</Button>
        </div>
        <div className="toolbar-right">
          <Input
            placeholder="搜索档案号/标题..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 220 }}
            allowClear
          />
          <Button
            type={showSearchPanel ? 'primary' : 'default'}
            onClick={() => setShowSearchPanel(!showSearchPanel)}
          >
            高级搜索
          </Button>
          <Dropdown
            menu={{
              items: LEDGER_COLS.map((col) => ({
                key: col.key,
                label: (
                  <Checkbox
                    checked={visibleCols.includes(col.key)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setVisibleCols([...visibleCols, col.key]);
                      } else {
                        setVisibleCols(visibleCols.filter((k) => k !== col.key));
                      }
                    }}
                  >
                    {col.label}
                  </Checkbox>
                ),
              })),
            }}
            trigger={['click']}
          >
            <Tooltip title="列设置"><Button icon={<SettingOutlined />} /></Tooltip>
          </Dropdown>
        </div>
      </div>

      {/* Advanced search panel */}
      {showSearchPanel && (
        <div className="card-wrapper" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { key: 'year', label: '年度' },
              { key: 'secLv', label: '保密等级' },
              { key: 'cat1', label: '一级类目' },
              { key: 'respPerson', label: '责任人' },
              { key: 'respDept', label: '责任部门' },
              { key: 'transferPerson', label: '移交人' },
              { key: 'transferDept', label: '移交部门' },
              { key: 'borrowStatus', label: '借阅状态' },
            ].map((f) => (
              <div key={f.key}>
                <div style={{ marginBottom: 4, fontSize: 13, fontWeight: 500 }}>{f.label}</div>
                {f.key === 'secLv' ? (
                  <Select
                    allowClear
                    style={{ width: '100%' }}
                    placeholder="全部"
                    onChange={(val) => setFilters({ ...filters, [f.key]: val || '' })}
                  >
                    <Option value="公开">公开</Option>
                    <Option value="内部">内部</Option>
                    <Option value="秘密">秘密</Option>
                    <Option value="机密">机密</Option>
                    <Option value="绝密">绝密</Option>
                  </Select>
                ) : f.key === 'borrowStatus' ? (
                  <Select
                    allowClear
                    style={{ width: '100%' }}
                    placeholder="全部"
                    onChange={(val) => setFilters({ ...filters, [f.key]: val || '' })}
                  >
                    <Option value="在库">在库</Option>
                    <Option value="借出">借出</Option>
                  </Select>
                ) : (
                  <Input
                    allowClear
                    placeholder="请输入"
                    onChange={(e) => setFilters({ ...filters, [f.key]: e.target.value })}
                  />
                )}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <Button onClick={() => setFilters({})}>重置</Button>
          </div>
        </div>
      )}

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="sn"
        scroll={{ x: 'max-content' }}
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        size="middle"
      />

      {/* Form Drawer */}
      <Drawer
        title={editingItem ? '编辑档案' : '新建档案'}
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}
        width={640}
      >
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="title" label="文件标题" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="year" label="年度" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="secLv" label="保密等级" rules={[{ required: true }]}>
              <Select>
                {['公开', '内部', '秘密', '机密', '绝密'].map((v) => (
                  <Option key={v} value={v}>{v}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="copies" label="实体份数">
              <Input type="number" />
            </Form.Item>
            <Form.Item name="cat1" label="一级类目" rules={[{ required: true }]}>
              <Select placeholder="请选择一级类目" allowClear
                onChange={() => form.setFieldValue('cat2', undefined)}>
                {cat1Options.map((c) => (
                  <Option key={c.name} value={c.name}>{c.name}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="cat2" label="二级类目">
              <Select placeholder={watchedCat1 ? '请选择二级类目' : '请先选择一级类目'}
                allowClear
                disabled={!watchedCat1}>
                {(cat2Map.get(watchedCat1) || []).map((c) => (
                  <Option key={c.name} value={c.name}>{c.name}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="respPerson" label="责任人">
              <Input />
            </Form.Item>
            <Form.Item name="respDept" label="责任部门">
              <Input />
            </Form.Item>
            <Form.Item name="transferPerson" label="移交人">
              <Input />
            </Form.Item>
            <Form.Item name="transferDept" label="移交部门">
              <Input />
            </Form.Item>
            <Form.Item name="fileDate" label="文件日期">
              <Input placeholder="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item name="receiveDate" label="接收日期">
              <Input placeholder="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item name="pages" label="页数">
              <Input type="number" />
            </Form.Item>
            <Form.Item name="fondsName" label="所属全宗">
              <Input />
            </Form.Item>
            <Form.Item name="whName" label="所在库房">
              <Input />
            </Form.Item>
          </div>
          <Form.Item name="summary" label="档案摘要">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      {/* Detail Drawer */}
      <Drawer
        title="档案详情"
        open={detailDrawerOpen}
        onClose={() => { setDetailDrawerOpen(false); setDetailItem(null); }}
        width={700}
      >
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="流水号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="档案号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="文件标题" span={2}>{detailItem.title}</Descriptions.Item>
            <Descriptions.Item label="年度">{detailItem.year}</Descriptions.Item>
            <Descriptions.Item label="保密等级">
              <Tag color={secLevelColors[detailItem.secLv]}>{detailItem.secLv}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="实体份数">{detailItem.copies}</Descriptions.Item>
            <Descriptions.Item label="页数">{detailItem.pages}</Descriptions.Item>
            <Descriptions.Item label="一级类目">{detailItem.cat1}</Descriptions.Item>
            <Descriptions.Item label="二级类目">{detailItem.cat2}</Descriptions.Item>
            <Descriptions.Item label="责任人">{detailItem.respPerson}</Descriptions.Item>
            <Descriptions.Item label="责任部门">{detailItem.respDept}</Descriptions.Item>
            <Descriptions.Item label="移交人">{detailItem.transferPerson}</Descriptions.Item>
            <Descriptions.Item label="移交部门">{detailItem.transferDept}</Descriptions.Item>
            <Descriptions.Item label="文件日期">{detailItem.fileDate}</Descriptions.Item>
            <Descriptions.Item label="接收日期">{detailItem.receiveDate}</Descriptions.Item>
            <Descriptions.Item label="所属全宗">{detailItem.fondsName}</Descriptions.Item>
            <Descriptions.Item label="所在库房">{detailItem.whName}</Descriptions.Item>
            <Descriptions.Item label="借阅状态">
              <Tag color={detailItem.borrowStatus === '在库' ? 'green' : 'orange'}>{detailItem.borrowStatus}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="借阅人">{detailItem.borrower}</Descriptions.Item>
            <Descriptions.Item label="保存状态">{detailItem.preserveStatus}</Descriptions.Item>
            <Descriptions.Item label="检查结果">{detailItem.checkResult}</Descriptions.Item>
            <Descriptions.Item label="检查时间">{detailItem.checkTime}</Descriptions.Item>
            <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{detailItem.updateTime}</Descriptions.Item>
            <Descriptions.Item label="档案摘要" span={2}>{detailItem.summary}</Descriptions.Item>
          </Descriptions>
        )}
        {detailItem?.files && detailItem.files.length > 0 && (
          <>
            <h4 style={{ margin: '16px 0 8px' }}>附件列表</h4>
            <Table
              dataSource={detailItem.files}
              rowKey="name"
              pagination={false}
              size="small"
              columns={[
                { title: '文件名', dataIndex: 'name', key: 'name' },
                { title: '摘要', dataIndex: 'summary', key: 'summary' },
                { title: '类型', dataIndex: 'type', key: 'type' },
              ]}
            />
          </>
        )}
      </Drawer>

      {/* Borrow Drawer */}
      <Drawer
        title="借阅申请"
        open={borrowDrawerOpen}
        onClose={() => { setBorrowDrawerOpen(false); setBorrowItem(null); }}
        width={500}
      >
        {borrowItem && (
          <div>
            <Descriptions column={1} bordered size="small" style={{ marginBottom: 20 }}>
              <Descriptions.Item label="档案号">{borrowItem.code}</Descriptions.Item>
              <Descriptions.Item label="文件标题">{borrowItem.title}</Descriptions.Item>
              <Descriptions.Item label="保密等级">
                <Tag color={secLevelColors[borrowItem.secLv]}>{borrowItem.secLv}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="当前状态">
                <Tag color={borrowItem.borrowStatus === '在库' ? 'green' : 'orange'}>{borrowItem.borrowStatus}</Tag>
              </Descriptions.Item>
            </Descriptions>
            <Form layout="vertical">
              <Form.Item label="借阅人" required><Input placeholder="请输入借阅人姓名" /></Form.Item>
              <Form.Item label="借阅类型" required>
                <Select defaultValue="内部借阅">
                  <Option value="内部借阅">内部借阅</Option>
                  <Option value="外部借阅">外部借阅</Option>
                </Select>
              </Form.Item>
              <Form.Item label="预计归还日期" required><Input placeholder="YYYY-MM-DD" /></Form.Item>
              <Form.Item label="借阅原因"><Input.TextArea rows={2} /></Form.Item>
            </Form>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <Button onClick={() => { setBorrowDrawerOpen(false); setBorrowItem(null); }}>取消</Button>
              <Button type="primary" onClick={() => { message.success('借阅申请已提交'); setBorrowDrawerOpen(false); setBorrowItem(null); }}>
                提交申请
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Import Drawer */}
      <Drawer
        title="导入档案数据"
        open={showImportDrawer}
        onClose={() => { setShowImportDrawer(false); setImportData([]); setImportFile(null); }}
        width={750}
      >
        <Steps current={importStep} style={{ marginBottom: 24 }}>
          <Steps.Step title="上传文件" />
          <Steps.Step title="预览确认" />
        </Steps>

        {importStep === 0 && (
          <div>
            <div style={{ marginBottom: 20, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 500 }}>导入类型：</span>
              <Radio.Group value={importMode} onChange={(e) => setImportMode(e.target.value)}>
                <Radio.Button value="add">追加导入（新增记录）</Radio.Button>
                <Radio.Button value="update">覆盖导入（按档案号更新已有记录）</Radio.Button>
              </Radio.Group>
            </div>

            <div style={{ marginBottom: 20 }}>
              <Button icon={<DownloadOutlined />} onClick={downloadTemplate}>
                下载导入模板（CSV）
              </Button>
              <span style={{ marginLeft: 12, color: '#8c8c8c', fontSize: 12 }}>
                下载后按模板格式填写数据，支持 .csv / .xlsx / .xls
              </span>
            </div>

            <Upload.Dragger
              accept=".csv,.xlsx,.xls"
              beforeUpload={handleFileParse}
              showUploadList={false}
              style={{ padding: 20 }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined style={{ fontSize: 48, color: '#1677ff' }} />
              </p>
              <p style={{ fontSize: 16 }}>点击或拖拽文件到此区域上传</p>
              <p style={{ color: '#8c8c8c' }}>支持 .csv / .xlsx / .xls 格式</p>
            </Upload.Dragger>
          </div>
        )}

        {importStep === 1 && (
          <div>
            <div style={{ marginBottom: 12, color: '#8c8c8c' }}>
              共解析 <b>{importData.length}</b> 条数据，模式：<b>{importMode === 'add' ? '追加导入' : '覆盖导入'}</b>
            </div>
            <Table
              columns={importColumns}
              dataSource={importData}
              rowKey={(_, i) => String(i)}
              scroll={{ x: 'max-content' }}
              pagination={{ pageSize: 8 }}
              size="small"
            />
            <div style={{ marginTop: 16, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button onClick={() => { setImportStep(0); setImportData([]); }}>返回</Button>
              <Button type="primary" onClick={doImport}>
                确认导入 {importData.length} 条
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default LedgerPage;

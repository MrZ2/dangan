import React, { useState, useMemo, useEffect } from 'react';
import { Table, Button, Tag, Space, Input, Drawer, Form, Descriptions, Select, message, Popconfirm, DatePicker, Timeline } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined, FileAddOutlined, ExportOutlined, UndoOutlined, AuditOutlined } from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useConfigStore } from '@/store/useConfigStore';
import { useApprovalStore } from '@/store/useApprovalStore';
import type { ApprovalInstance } from '@/types/approval';
import { exportToExcel } from '@/utils/exportUtils';
import type { ArchiveLedger, ReceiveArchive } from '@/types/archive';
import type { Category } from '@/types/config';
import dayjs from 'dayjs';

const { Option } = Select;
const secLevelColors: Record<string, string> = { '公开': 'green', '内部': 'orange', '秘密': 'gold', '机密': 'red', '绝密': 'magenta' };

const ReceiveCreate: React.FC = () => {
  const store = useArchiveStore();
  const {
    receiveArchives, addReceiveArchive, updateReceiveArchive, deleteReceiveArchive,
    addLedgerItem, getNextSn, getNextCode, temporaryPreArchive, setTemporaryPreArchive,
  } = store;
  const configStore = useConfigStore();
  const approvalStore = useApprovalStore();
  const categories = configStore.categories as Category[];
  const cat1Options = categories.filter(c => c.level === 1);
  const cat2Map = new Map<string, Category[]>();
  categories.filter(c => c.level === 2).forEach(c => {
    if (!cat2Map.has(c.parent)) cat2Map.set(c.parent, []);
    cat2Map.get(c.parent)!.push(c);
  });
  const [searchText, setSearchText] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('');
  const [secLvFilter, setSecLvFilter] = useState<string>('');
  const [cat1Filter, setCat1Filter] = useState<string>('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ReceiveArchive | null>(null);
  const [detailItem, setDetailItem] = useState<ReceiveArchive | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditItem, setAuditItem] = useState<ApprovalInstance | null>(null);
  const [form] = Form.useForm();
  const watchedCat1 = Form.useWatch('cat1', form);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // Auto-open form with pre-archive data
  useEffect(() => {
    if (temporaryPreArchive) {
      const pa = temporaryPreArchive;
      const vals: any = {
        title: pa.title,
        year: pa.year,
        cat1: pa.cat1,
        cat2: pa.cat2,
        copies: pa.copies,
        fileDate: pa.fileDate ? dayjs(pa.fileDate) : undefined,
      };
      form.setFieldsValue(vals);
      setEditingItem(null);
      setDrawerOpen(true);
      // Don't clear yet - will clear after save
    }
  }, [temporaryPreArchive]);

  const filtered = useMemo(() => {
    if (!searchText && !yearFilter && !secLvFilter && !cat1Filter) return receiveArchives;
    return receiveArchives.filter(item => {
      if (searchText && !item.title.includes(searchText) && !item.code.includes(searchText) && !item.sn.includes(searchText)) return false;
      if (yearFilter && item.year !== yearFilter) return false;
      if (secLvFilter && item.secLv !== secLvFilter) return false;
      if (cat1Filter && item.cat1 !== cat1Filter) return false;
      return true;
    });
  }, [receiveArchives, searchText, yearFilter, secLvFilter, cat1Filter]);

  const columns: ColumnsType<ReceiveArchive> = [
    { title: '流水号', dataIndex: 'sn', width: 130 },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (v: string) => (
        <Tag color={v === 'done' ? 'green' : v === 'pending' ? 'orange' : 'default'}>
          {v === 'done' ? '已归档' : v === 'pending' ? '待归档' : v || '待归档'}
        </Tag>
      ),
    },
    {
      title: '审批状态', dataIndex: 'approvalStatus', width: 100,
      render: (v: string) => {
        if (!v) return <Tag>无需审批</Tag>;
        const color = v === '已通过' ? 'green' : v === '审批中' ? 'orange' : v === '已撤销' ? 'default' : 'red';
        return <Tag color={color}>{v}</Tag>;
      },
    },
    { title: '建档日期', dataIndex: 'archDate', width: 100 },
    { title: '档案号', dataIndex: 'code', width: 120 },
    {
      title: '密级', dataIndex: 'secLv', width: 80,
      render: (v: string) => <Tag color={secLevelColors[v]}>{v}</Tag>,
    },
    { title: '文件标题', dataIndex: 'title', width: 200, ellipsis: true },
    { title: '年度', dataIndex: 'year', width: 70, sorter: (a, b) => Number(a.year) - Number(b.year) },
    { title: '文件日期', dataIndex: 'fileDate', width: 100, sorter: (a, b) => (a.fileDate || '').localeCompare(b.fileDate || '') },
    { title: '一级类目', dataIndex: 'cat1', width: 100 },
    { title: '二级类目', dataIndex: 'cat2', width: 100 },
    { title: '份数', dataIndex: 'copies', width: 60, align: 'center', sorter: (a, b) => a.copies - b.copies },
    { title: '责任人', dataIndex: 'respPerson', width: 80 },
    { title: '责任部门', dataIndex: 'respDept', width: 110 },
    { title: '提交人', dataIndex: 'submitter', width: 80 },
    { title: '提交时间', dataIndex: 'submitTime', width: 150, sorter: (a, b) => (a.submitTime || '').localeCompare(b.submitTime || '') },
    {
      title: '操作', key: 'actions', width: 300, fixed: 'right',
      render: (_, record) => {
        const isApproving = record.approvalStatus === '审批中';
        const isRejected = record.approvalStatus === '已驳回' || record.approvalStatus === '已撤销';
        const isDone = record.status === 'done';

        return (
          <Space size="small">
            <Button type="link" size="small" icon={<EyeOutlined />}
              onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>

            {isApproving ? (
              <>
                <Popconfirm title="确认撤销审核？撤销后可重新编辑" onConfirm={() => {
                  if (record.approvalId) useApprovalStore.getState().deleteInstance(record.approvalId);
                  updateReceiveArchive(record.sn, { approvalStatus: '已撤销' });
                  message.success('审核已撤销');
                }}>
                  <Button type="link" size="small" icon={<UndoOutlined />}>撤销审核</Button>
                </Popconfirm>
                {record.approvalId && (
                  <Button type="link" size="small" icon={<AuditOutlined />}
                    onClick={() => {
                      const inst = useApprovalStore.getState().instances.find(i => i.id === record.approvalId);
                      if (inst) { setAuditItem(inst); setAuditOpen(true); }
                    }}>审核记录</Button>
                )}
              </>
            ) : (
              <>
                {!isDone && (
                  <Button type="link" size="small" icon={<EditOutlined />}
                    onClick={() => {
                      setEditingItem(record);
                      const vals = { ...record } as any;
                      ['fileDate', 'archDate'].forEach((k) => {
                        if (vals[k]) vals[k] = dayjs(vals[k]);
                      });
                      form.setFieldsValue(vals);
                      setDrawerOpen(true);
                    }}>编辑</Button>
                )}
                {!isDone && !isRejected && (
                  <Popconfirm key="archive" title="确认归档入台账？将自动生成档案台账记录" onConfirm={() => {
                    const ledgerItem: ArchiveLedger = {
                      sn: getNextSn(),
                      code: getNextCode(),
                      year: record.year || '',
                      title: record.title,
                      secLv: record.secLv || '内部',
                      copies: record.copies || 1,
                      cat1: record.cat1 || '',
                      cat2: record.cat2 || '',
                      respPerson: record.respPerson || '',
                      respDept: record.respDept || '',
                      transferPerson: record.respPerson || '',
                      transferDept: record.respDept || '',
                      fileDate: record.fileDate || '',
                      receiveDate: record.archDate || '',
                      pages: 0,
                      summary: '',
                      fondsNo: record.fondsNo || '',
                      fondsName: record.fondsName || '',
                      whName: '',
                      whNo: '',
                      caseNo: '',
                      caseName: '',
                      seqNo: '',
                      borrowStatus: '在库',
                      borrower: '',
                      preserveStatus: '正常',
                      destroyTime: '',
                      checkResult: '',
                      checkTime: '',
                      submitter: record.submitter || '管理员',
                      submitTime: new Date().toLocaleString('zh-CN'),
                      updateTime: new Date().toLocaleString('zh-CN'),
                      files: record.files || [],
                    };
                    addLedgerItem(ledgerItem);
                    updateReceiveArchive(record.sn, { status: 'done' });
                    message.success('归档成功，已生成档案台账记录');
                  }}>
                    <Button type="link" size="small" icon={<FileAddOutlined />} style={{ color: '#52c41a' }}>归档</Button>
                  </Popconfirm>
                )}
                <Popconfirm title="确定删除?" onConfirm={() => { deleteReceiveArchive(record.sn); message.success('删除成功'); }}>
                  <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
                </Popconfirm>
                {record.approvalId && (
                  <Button type="link" size="small" icon={<AuditOutlined />}
                    onClick={() => {
                      const inst = useApprovalStore.getState().instances.find(i => i.id === record.approvalId);
                      if (inst) { setAuditItem(inst); setAuditOpen(true); }
                    }}>审核记录</Button>
                )}
              </>
            )}
          </Space>
        );
      },
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values) => {
      const processed = { ...values };
      ['fileDate', 'archDate'].forEach((k) => {
        if (processed[k]) processed[k] = dayjs(processed[k]).format('YYYY-MM-DD');
      });
      if (editingItem) {
        updateReceiveArchive(editingItem.sn, processed);
        message.success('更新成功');
      } else {
        const jsSn = `JS-2025-${String(store.nextJs).padStart(3, '0')}`;
        const paSn = temporaryPreArchive?.sn;
        const newItem = {
          ...values,
          sn: jsSn,
          status: 'pending',
          submitter: '管理员',
          submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
          files: temporaryPreArchive?.files || [],
          preArchiveSn: paSn,
        };
        // Mark original pre-archive as done if coming from pre-archive
        if (paSn && temporaryPreArchive) {
          store.updatePreArchive(paSn, { status: 'done' });
          setTemporaryPreArchive(null);
        }
        // 检查接收建档审批流
        try {
          const cat = newItem.cat1 || '';
          const flow = cat ? approvalStore.flows?.find(f => f.type === 'add' && f.status === '启用' && (f.categories.includes(cat) || f.categories.length === 0)) : null;
          if (flow) {
            const apSn = `AP-${String(approvalStore.nextAp).padStart(3, '0')}`;
            const inst: ApprovalInstance = {
              id: apSn, type: 'add', flowId: flow.id, flowName: flow.name,
              archiveCode: jsSn, archiveTitle: newItem.title,
              category: cat, applicant: '管理员',
              applyDate: new Date().toLocaleDateString('zh-CN'), currentLevel: 1,
              steps: flow.steps.map(s => ({
                level: s.level, name: s.name, mode: s.mode, approvers: [...s.approvers],
                results: [], status: 'pending' as const,
              })),
              status: 'pending' as const, cc: [...(flow.cc || [])], ccRead: [], finishTime: '',
            };
            approvalStore.addInstance(inst);
            newItem.approvalStatus = '审批中';
            newItem.approvalId = apSn;
          } else {
            newItem.approvalStatus = '已通过';
          }
        } catch (_e) { newItem.approvalStatus = '已通过'; }
        addReceiveArchive(newItem);
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingItem(null);
    });
  };

  const handleBatchArchive = () => {
    if (selectedRowKeys.length === 0) { message.warning('请先选择要归档的记录'); return; }
    const pendingItems = receiveArchives.filter(r => selectedRowKeys.includes(r.sn) && r.status !== 'done' && (r.approvalStatus === '已通过' || !r.approvalStatus));
    if (pendingItems.length === 0) { message.warning('选中的记录没有可归档的'); return; }
    let count = 0;
    pendingItems.forEach(record => {
      const ledgerItem: ArchiveLedger = {
        sn: getNextSn(), code: getNextCode(),
        year: record.year || '', title: record.title, secLv: record.secLv || '内部',
        copies: record.copies || 1, cat1: record.cat1 || '', cat2: record.cat2 || '',
        respPerson: record.respPerson || '', respDept: record.respDept || '',
        transferPerson: record.respPerson || '', transferDept: record.respDept || '',
        fileDate: record.fileDate || '', receiveDate: record.archDate || '',
        pages: 0, summary: '', fondsNo: record.fondsNo || '', fondsName: record.fondsName || '',
        whName: '', whNo: '', caseNo: '', caseName: '', seqNo: '',
        borrowStatus: '在库', borrower: '', preserveStatus: '正常',
        destroyTime: '', checkResult: '', checkTime: '',
        submitter: record.submitter || '管理员',
        submitTime: new Date().toLocaleString('zh-CN'),
        updateTime: new Date().toLocaleString('zh-CN'),
        files: record.files || [],
      };
      addLedgerItem(ledgerItem);
      updateReceiveArchive(record.sn, { status: 'done' });
      count++;
    });
    message.success(`已归档 ${count} 条记录`);
    setSelectedRowKeys([]);
  };

  const handleBatchDelete = () => {
    let count = 0;
    selectedRowKeys.forEach((key) => { deleteReceiveArchive(String(key)); count++; });
    message.success(`\u5df2\u5220\u9664 ${count} \u6761\u8bb0\u5f55`);
    setSelectedRowKeys([]);
  };

  return (
    <div>
      <h2 className="page-title">接收建档</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingItem(null); form.resetFields(); setDrawerOpen(true); }}>
            新建接收建档
          </Button>
          <Button icon={<ExportOutlined />} onClick={() => {
            if (filtered.length === 0) { message.warning('无数据可导出'); return; }
            const cols = [
              { title: '流水号', dataIndex: 'sn' }, { title: '状态', dataIndex: 'status' },
              { title: '档案号', dataIndex: 'code' }, { title: '文件标题', dataIndex: 'title' },
              { title: '年度', dataIndex: 'year' }, { title: '密级', dataIndex: 'secLv' },
              { title: '一级类目', dataIndex: 'cat1' }, { title: '二级类目', dataIndex: 'cat2' },
              { title: '责任人', dataIndex: 'respPerson' }, { title: '提交人', dataIndex: 'submitter' },
              { title: '提交时间', dataIndex: 'submitTime' },
            ];
            exportToExcel(filtered as any, cols, '接收建档_' + new Date().toISOString().slice(0, 10));
            message.success('导出成功');
          }}>导出</Button>
          {selectedRowKeys.length > 0 && (
            <Space>
              <Popconfirm title={`确定批量归档 ${selectedRowKeys.length} 条？`} onConfirm={handleBatchArchive}>
                <Button icon={<FileAddOutlined />}>批量归档({selectedRowKeys.length})</Button>
              </Popconfirm>
              <Popconfirm title={`确定删除选中的 ${selectedRowKeys.length} 条？`} onConfirm={handleBatchDelete}>
                <Button danger icon={<DeleteOutlined />}>批量删除({selectedRowKeys.length})</Button>
              </Popconfirm>
            </Space>
          )}
        </div>
        <div className="toolbar-right">
          <Select allowClear placeholder="年度" style={{ width: 100 }}
            value={yearFilter || undefined} onChange={v => setYearFilter(v || '')}>
            {['2023', '2024', '2025', '2026'].map(y => <Option key={y} value={y}>{y}</Option>)}
          </Select>
          <Select allowClear placeholder="密级" style={{ width: 100 }}
            value={secLvFilter || undefined} onChange={v => setSecLvFilter(v || '')}>
            {['公开', '内部', '秘密', '机密', '绝密'].map(v => <Option key={v} value={v}>{v}</Option>)}
          </Select>
          <Select allowClear placeholder="一级类目" style={{ width: 120 }}
            value={cat1Filter || undefined} onChange={v => setCat1Filter(v || '')}>
            {cat1Options.map(c => <Option key={c.name} value={c.name}>{c.name}</Option>)}
          </Select>
          <Input.Search placeholder="搜索..." style={{ width: 200 }}
            value={searchText} onChange={(e) => setSearchText(e.target.value)} allowClear />
        </div>
      </div>

      <Table columns={columns} dataSource={filtered} rowKey="sn" scroll={{ x: 'max-content' }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        pagination={{ pageSize: 10, showTotal: (t) => `\u5171 ${t} \u6761` }} size="middle" />
      <Drawer title={editingItem ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); setTemporaryPreArchive(null); }} width={640}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="title" label="文件标题" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="code" label="档案号"><Input /></Form.Item>
            <Form.Item name="secLv" label="密级">
              <Select>{['公开', '内部', '秘密', '机密', '绝密'].map(v => <Option key={v} value={v}>{v}</Option>)}</Select>
            </Form.Item>
            <Form.Item name="respPerson" label="责任人"><Input /></Form.Item>
            <Form.Item name="respDept" label="责任部门"><Input /></Form.Item>
            <Form.Item name="fondsName" label="所属全宗">
              <Select placeholder="\u8bf7\u9009\u62e9\u5168\u5b97" allowClear showSearch
                optionFilterProp="label"
                options={configStore.fonds.map(f => ({ label: f.name, value: f.name }))} />
            </Form.Item>
            <Form.Item name="year" label="年度" rules={[({ getFieldValue }) => ({
              validator(_, value) {
                const fileDate = getFieldValue('fileDate');
                if (!value || !fileDate) return Promise.resolve();
                if (String(value) === String(fileDate.year?.() ?? fileDate.getFullYear?.() ?? '')) return Promise.resolve();
                return Promise.reject(new Error('年度需与文件日期年份一致'));
              },
            })]}><Input /></Form.Item>
            <Form.Item name="fileDate" label="文件日期" dependencies={['archDate']}
              rules={[({ getFieldValue }) => ({
                validator(_, value) {
                  const archDate = getFieldValue('archDate');
                  if (!value || !archDate) return Promise.resolve();
                  if (value.isBefore(archDate) || value.isSame(archDate, 'day')) return Promise.resolve();
                  return Promise.reject(new Error('文件日期不能晚于建档日期'));
                },
              })]}><DatePicker style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="cat1" label="一级类目">
              <Select placeholder="请选择一级类目" allowClear onChange={() => form.setFieldValue('cat2', undefined)}>
                {cat1Options.map(c => <Option key={c.name} value={c.name}>{c.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="cat2" label="二级类目">
              <Select placeholder={watchedCat1 ? '请选择二级类目' : '请先选择一级类目'} allowClear disabled={!watchedCat1}>
                {(cat2Map.get(watchedCat1) || []).map(c => <Option key={c.name} value={c.name}>{c.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="copies" label="份数" rules={[{ type: 'number', min: 1, message: '份数必须>=1', transform: (v: string) => Number(v) }]}><Input type="number" /></Form.Item>
            <Form.Item name="archDate" label="建档日期"><DatePicker style={{ width: '100%' }} /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (<>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="流水号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="归档状态">
              <Tag color={detailItem.status === 'done' ? 'green' : 'orange'}>
                {detailItem.status === 'done' ? '已归档' : '待归档'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="档案号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="文件标题" span={2}>{detailItem.title}</Descriptions.Item>
            <Descriptions.Item label="密级">{detailItem.secLv}</Descriptions.Item>
            <Descriptions.Item label="责任人">{detailItem.respPerson}</Descriptions.Item>
            <Descriptions.Item label="责任部门">{detailItem.respDept}</Descriptions.Item>
            <Descriptions.Item label="所属全宗">{detailItem.fondsName}</Descriptions.Item>
            <Descriptions.Item label="年度">{detailItem.year}</Descriptions.Item>
            <Descriptions.Item label="文件日期">{detailItem.fileDate}</Descriptions.Item>
            <Descriptions.Item label="一级类目">{detailItem.cat1}</Descriptions.Item>
            <Descriptions.Item label="二级类目">{detailItem.cat2}</Descriptions.Item>
            <Descriptions.Item label="份数">{detailItem.copies}</Descriptions.Item>
            <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
          </Descriptions>
          {detailItem.approvalStatus === '已驳回' && detailItem.approvalId && (() => {
            const inst = useApprovalStore.getState().instances.find(i => i.id === detailItem.approvalId);
            const rejectedStep = inst?.steps.find(s => s.status === 'rejected');
            const rejectedResult = rejectedStep?.results.find(r => r.action === 'rejected');
            return rejectedResult ? (
              <div style={{ marginTop: 16, padding: 12, background: '#fff2f0', borderRadius: 8, border: '1px solid #ffccc7' }}>
                <div style={{ fontWeight: 500, color: '#ff4d4f', marginBottom: 4 }}>驳回原因</div>
                <div style={{ fontSize: 13 }}>审批人：{rejectedResult.approver} · {rejectedResult.time}</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{rejectedResult.comment}</div>
              </div>
            ) : null;
          })()}
        </>)}
      </Drawer>

      {/* Audit Record Drawer */}
      <Drawer title="审核进度" open={auditOpen}
        onClose={() => { setAuditOpen(false); setAuditItem(null); }} width={550}>
        {auditItem && (
          <div>
            <div style={{ marginBottom: 16, padding: 12, background: '#fafafa', borderRadius: 8 }}>
              <div style={{ fontSize: 13, color: '#8c8c8c' }}>
                {auditItem.id} · {auditItem.flowName}
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, margin: '4px 0' }}>{auditItem.archiveTitle}</div>
              <div>档案号：{auditItem.archiveCode} · 申请人：{auditItem.applicant} · {auditItem.applyDate}</div>
              <div style={{ marginTop: 4 }}>
                状态：<Tag color={auditItem.status === 'approved' ? 'green' : auditItem.status === 'rejected' ? 'red' : 'orange'}>
                  {auditItem.status === 'approved' ? '已通过' : auditItem.status === 'rejected' ? '已驳回' : '审批中'}
                </Tag>
              </div>
            </div>
            <div style={{ fontWeight: 500, marginBottom: 8 }}>审批时间线</div>
            <Timeline
              items={auditItem.steps.map((step) => ({
                color: step.status === 'approved' ? 'green' : step.status === 'rejected' ? 'red' : 'blue',
                children: (
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      第{step.level}级 · {step.name}
                      <Tag color={step.status === 'approved' ? 'green' : step.status === 'rejected' ? 'red' : 'orange'} style={{ marginLeft: 8 }}>
                        {step.status === 'approved' ? '已通过' : step.status === 'rejected' ? '已驳回' : '待审批'}
                      </Tag>
                      <Tag style={{ marginLeft: 4 }}>{step.mode === 'joint' ? '会审' : '单审'}</Tag>
                    </div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>审批人：{step.approvers.join('、')}</div>
                    {step.results.length === 0 && <div style={{ fontSize: 12, color: '#bbb' }}>暂无操作</div>}
                    {step.results.map((r, i) => (
                      <div key={i} style={{ fontSize: 12, marginTop: 6, padding: '4px 8px', background: '#fafafa', borderRadius: 4 }}>
                        <b>{r.approver}</b>
                        <Tag color={r.action === 'approved' ? 'green' : 'red'} style={{ marginLeft: 8 }}>
                          {r.action === 'approved' ? '通过' : '驳回'}
                        </Tag>
                        <span style={{ color: '#8c8c8c', marginLeft: 8 }}>{r.time}</span>
                        {r.comment && <div style={{ color: '#595959', marginTop: 2 }}>意见：{r.comment}</div>}
                      </div>
                    ))}
                  </div>
                ),
              }))}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default ReceiveCreate;

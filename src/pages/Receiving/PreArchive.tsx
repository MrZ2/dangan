import React, { useState, useMemo } from 'react';
import { Table, Button, Tag, Space, Input, Select, Drawer, Form, Descriptions, message, Popconfirm, DatePicker, Timeline } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, ExportOutlined, DeleteOutlined } from '@ant-design/icons';
import type { PreArchive } from '@/types/archive';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useConfigStore } from '@/store/useConfigStore';
import { useApprovalStore } from '@/store/useApprovalStore';
import type { ApprovalInstance } from '@/types/approval';
import { exportToExcel } from '@/utils/exportUtils';
import type { Category } from '@/types/config';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { Option } = Select;

const PreArchivePage: React.FC = () => {
  const navigate = useNavigate();
  const store = useArchiveStore();
  const { preArchive, addPreArchive, updatePreArchive, deletePreArchive } = store;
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
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [yearFilter, setYearFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [cat1Filter, setCat1Filter] = useState<string>('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PreArchive | null>(null);
  const [detailItem, setDetailItem] = useState<PreArchive | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditItem, setAuditItem] = useState<ApprovalInstance | null>(null);
  const [form] = Form.useForm();
  const watchedCat1 = Form.useWatch('cat1', form);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const filtered = useMemo(() => {
    return preArchive.filter(item => {
      if (searchText && !item.title.includes(searchText) && !item.sn.includes(searchText)) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      if (yearFilter && item.year !== yearFilter) return false;
      if (sourceFilter && !item.source.includes(sourceFilter)) return false;
      if (cat1Filter && item.cat1 !== cat1Filter) return false;
      return true;
    });
  }, [preArchive, searchText, statusFilter, yearFilter, sourceFilter, cat1Filter]);

  const columns: ColumnsType<PreArchive> = [
    { title: '流水号', dataIndex: 'sn', width: 130 },
    { title: '来源', dataIndex: 'source', width: 100 },
    { title: '文件标题', dataIndex: 'title', width: 220, ellipsis: true },
    { title: '年度', dataIndex: 'year', width: 70, sorter: (a, b) => Number(a.year) - Number(b.year) },
    { title: '文件日期', dataIndex: 'fileDate', width: 100, sorter: (a, b) => (a.fileDate || '').localeCompare(b.fileDate || '') },
    { title: '一级类目', dataIndex: 'cat1', width: 100 },
    { title: '二级类目', dataIndex: 'cat2', width: 100 },
    { title: '份数', dataIndex: 'copies', width: 60, align: 'center', sorter: (a, b) => a.copies - b.copies },
    { title: '提交人', dataIndex: 'submitter', width: 80 },
    { title: '提交部门', dataIndex: 'submitDept', width: 110 },
    { title: '接收日期', dataIndex: 'receiveDate', width: 100, sorter: (a, b) => (a.receiveDate || '').localeCompare(b.receiveDate || '') },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (v: string) => (
        <Tag color={v === 'done' ? 'green' : v === 'pending' ? 'orange' : 'red'}>
          {v === 'done' ? '已处理' : v === 'pending' ? '待处理' : '驳回'}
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
    {
      title: '操作', key: 'actions', width: 300, fixed: 'right',
      render: (_, record) => {
        const isApproving = record.approvalStatus === '审批中';
        const isApproved = record.approvalStatus === '已通过';
        const isRejected = record.approvalStatus === '已驳回' || record.approvalStatus === '已撤销';
        const isDone = record.status === 'done';

        return (
          <Space size="small">
            <Button type="link" size="small"
              onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>

            {isApproving && (
              <Popconfirm title="确认撤销审核？撤销后可重新编辑" onConfirm={() => {
                if (record.approvalId) useApprovalStore.getState().deleteInstance(record.approvalId);
                updatePreArchive(record.sn, { approvalStatus: '已撤销' });
                message.success('审核已撤销');
              }}>
                <Button type="link" size="small">撤销审核</Button>
              </Popconfirm>
            )}

            {!isDone && !isApproving && !isApproved && (
              <Button type="link" size="small"
                onClick={() => {
                  setEditingItem(record);
                  const vals = { ...record } as any;
                  ['fileDate', 'receiveDate'].forEach((k) => {
                    if (vals[k]) vals[k] = dayjs(vals[k]);
                  });
                  form.setFieldsValue(vals);
                  setDrawerOpen(true);
                }}>编辑</Button>
            )}

            {!isDone && !isApproving && !isRejected && (
              <Button type="link" size="small" style={{ color: '#1677ff' }}
                onClick={() => {
                  store.setTemporaryPreArchive(record);
                  navigate('/archives/create');
                }}>转入接收建档</Button>
            )}

            <Popconfirm title="确定删除?" onConfirm={() => { deletePreArchive(record.sn); message.success('删除成功'); }}>
              <Button type="link" size="small" danger>删除</Button>
            </Popconfirm>

            {record.approvalId && (
              <Button type="link" size="small"
                onClick={() => {
                  const inst = useApprovalStore.getState().instances.find(i => i.id === record.approvalId);
                  if (inst) { setAuditItem(inst); setAuditOpen(true); }
                }}>审核记录</Button>
            )}
          </Space>
        );
      },
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values) => {
      const processed = { ...values };
      ['fileDate', 'receiveDate'].forEach((k) => {
        if (processed[k]) processed[k] = dayjs(processed[k]).format('YYYY-MM-DD');
      });
      if (editingItem) {
        updatePreArchive(editingItem.sn, processed);
        message.success('更新成功');
      } else {
        const paSn = `PA-2025-${String(store.nextPa).padStart(3, '0')}`;
        const newItem: PreArchive = {
          ...values,
          sn: paSn,
          submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
          status: 'pending',
          files: [],
        };
        // 检查预归档审批流
        try {
          const cat = newItem.cat1 || '';
          const flow = cat ? approvalStore.flows?.find(f => f.type === 'add' && f.status === '启用' && (f.categories.includes(cat) || f.categories.length === 0)) : null;
          if (flow) {
            const apSn = `AP-${String(approvalStore.nextAp).padStart(3, '0')}`;
            const inst: ApprovalInstance = {
              id: apSn, type: 'add', flowId: flow.id, flowName: flow.name,
              archiveCode: paSn, archiveTitle: newItem.title,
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
        addPreArchive(newItem);
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingItem(null);
    });
  };

  const handleBatchDelete = () => {
    let count = 0;
    selectedRowKeys.forEach((key) => { deletePreArchive(String(key)); count++; });
    message.success(`\u5df2\u5220\u9664 ${count} \u6761\u8bb0\u5f55`);
    setSelectedRowKeys([]);
  };

  return (
    <div>
      <h2 className="page-title">预归档文件</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingItem(null); form.resetFields(); setDrawerOpen(true); }}>
            新建预归档文件
          </Button>
          <Button icon={<ExportOutlined />} onClick={() => {
            if (filtered.length === 0) { message.warning('无数据可导出'); return; }
            const cols = [
              { title: '流水号', dataIndex: 'sn' }, { title: '来源', dataIndex: 'source' },
              { title: '文件标题', dataIndex: 'title' }, { title: '年度', dataIndex: 'year' },
              { title: '文件日期', dataIndex: 'fileDate' }, { title: '一级类目', dataIndex: 'cat1' },
              { title: '二级类目', dataIndex: 'cat2' }, { title: '份数', dataIndex: 'copies' },
              { title: '状态', dataIndex: 'status' }, { title: '提交人', dataIndex: 'submitter' },
              { title: '接收日期', dataIndex: 'receiveDate' },
            ];
            exportToExcel(filtered as any, cols, '预归档_' + new Date().toISOString().slice(0, 10));
            message.success('导出成功');
          }}>导出</Button>
          {selectedRowKeys.length > 0 && (
            <Popconfirm title={`确定删除选中的 ${selectedRowKeys.length} 条？`} onConfirm={handleBatchDelete}>
              <Button danger icon={<DeleteOutlined />}>批量删除({selectedRowKeys.length})</Button>
            </Popconfirm>
          )}
        </div>
        <div className="toolbar-right">
          <Select allowClear placeholder="年度" style={{ width: 100 }}
            value={yearFilter || undefined} onChange={v => setYearFilter(v || '')}>
            {['2023', '2024', '2025', '2026'].map(y => <Option key={y} value={y}>{y}</Option>)}
          </Select>
          <Select allowClear placeholder="来源" style={{ width: 110 }}
            value={sourceFilter || undefined} onChange={v => setSourceFilter(v || '')}>
            {[...new Set(preArchive.map(p => p.source).filter(Boolean))].map(s => <Option key={s} value={s}>{s}</Option>)}
          </Select>
          <Select allowClear placeholder="一级类目" style={{ width: 120 }}
            value={cat1Filter || undefined} onChange={v => setCat1Filter(v || '')}>
            {cat1Options.map(c => <Option key={c.name} value={c.name}>{c.name}</Option>)}
          </Select>
          <Select allowClear placeholder="状态筛选" style={{ width: 120 }}
            value={statusFilter || undefined} onChange={v => setStatusFilter(v || '')}>
            <Option value="pending">待处理</Option>
            <Option value="done">已处理</Option>
            <Option value="reject">驳回</Option>
          </Select>
          <Input.Search placeholder="搜索..." style={{ width: 200 }}
            value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
        </div>
      </div>

      <Table columns={columns} dataSource={filtered} rowKey="sn" scroll={{ x: 'max-content' }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        pagination={{ pageSize: 10, showTotal: (t) => `\u5171 ${t} \u6761` }} size="middle" />

      {/* Form Drawer */}
      <Drawer title={editingItem ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }} width={600}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="title" label="文件标题" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="source" label="来源" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="year" label="年度" rules={[({ getFieldValue }) => ({
              validator(_, value) {
                const fileDate = getFieldValue('fileDate');
                if (!value || !fileDate) return Promise.resolve();
                if (String(value) === String(fileDate.year?.() ?? fileDate.getFullYear?.() ?? '')) return Promise.resolve();
                return Promise.reject(new Error('年度需与文件日期年份一致'));
              },
            })]}><Input /></Form.Item>
            <Form.Item name="fileDate" label="文件日期" dependencies={['receiveDate']}
              rules={[({ getFieldValue }) => ({
                validator(_, value) {
                  const receiveDate = getFieldValue('receiveDate');
                  if (!value || !receiveDate) return Promise.resolve();
                  if (value.isBefore(receiveDate) || value.isSame(receiveDate, 'day')) return Promise.resolve();
                  return Promise.reject(new Error('文件日期不能晚于接收日期'));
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
            <Form.Item name="submitter" label="提交人"><Input /></Form.Item>
            <Form.Item name="submitDept" label="提交部门"><Input /></Form.Item>
            <Form.Item name="receiveDate" label="接收日期" dependencies={['fileDate']}
              rules={[({ getFieldValue }) => ({
                validator(_, value) {
                  const fileDate = getFieldValue('fileDate');
                  if (!value || !fileDate) return Promise.resolve();
                  if (value.isAfter(fileDate) || value.isSame(fileDate, 'day')) return Promise.resolve();
                  return Promise.reject(new Error('接收日期不能早于文件日期'));
                },
              })]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      {/* Detail Drawer */}
      <Drawer title="文件详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="流水号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="来源">{detailItem.source}</Descriptions.Item>
            <Descriptions.Item label="文件标题" span={2}>{detailItem.title}</Descriptions.Item>
            <Descriptions.Item label="年度">{detailItem.year}</Descriptions.Item>
            <Descriptions.Item label="文件日期">{detailItem.fileDate}</Descriptions.Item>
            <Descriptions.Item label="一级类目">{detailItem.cat1}</Descriptions.Item>
            <Descriptions.Item label="二级类目">{detailItem.cat2}</Descriptions.Item>
            <Descriptions.Item label="份数">{detailItem.copies}</Descriptions.Item>
            <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
            <Descriptions.Item label="提交部门">{detailItem.submitDept}</Descriptions.Item>
            <Descriptions.Item label="接收日期">{detailItem.receiveDate}</Descriptions.Item>
            <Descriptions.Item label="状态">{detailItem.status}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{detailItem.updateTime}</Descriptions.Item>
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
          </>
        )}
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

export default PreArchivePage;

import React, { useState, useMemo } from 'react';
import {
  Table, Button, Tag, Space, Drawer, Form, Input, Select, DatePicker,
  Descriptions, message, Popconfirm, Timeline,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined,
  DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useConfigStore } from '@/store/useConfigStore';
import type { BorrowApply } from '@/types/archive';
import dayjs from 'dayjs';

const { Option } = Select;

type BorrowType = 'pending' | 'apply' | 'electronic' | 'physical' | 'return' | 'search';

interface Props {
  type: BorrowType;
  title: string;
}

const secColors: Record<string, string> = {
  '公开': 'green', '内部': 'orange', '秘密': 'gold', '机密': 'red', '绝密': 'magenta',
};
const flowColors: Record<string, string> = {
  '审批中': 'orange', '已完成': 'green', '驳回': 'red',
};

const BorrowingList: React.FC<Props> = ({ type, title }) => {
  const store = useArchiveStore();
  const { borrowApply, addBorrowApply, updateBorrowApply, deleteBorrowApply, ledger } = store;
  const approvalStore = useApprovalStore();
  const configStore = useConfigStore();
  const [searchText, setSearchText] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BorrowApply | null>(null);
  const [detailItem, setDetailItem] = useState<BorrowApply | null>(null);
  const [form] = Form.useForm();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [returnFilter, setReturnFilter] = useState<string>('');
  // Apply-specific filters
  const [applyBorrower, setApplyBorrower] = useState('');
  const [applyDateFrom, setApplyDateFrom] = useState('');
  const [applyDateTo, setApplyDateTo] = useState('');
  const [applyTitle, setApplyTitle] = useState('');
  const [applySecLv, setApplySecLv] = useState('');
  const [applyStatus, setApplyStatus] = useState('');
  const [applyArchiveType, setApplyArchiveType] = useState('');

  const filteredData = useMemo(() => {
    let data = [...borrowApply];
    switch (type) {
      case 'pending':   data = data.filter((b) => b.flowStatus === '审批中'); break;
      case 'electronic': data = data.filter((b) => b.type === '内部借阅'); break;
      case 'physical':  data = data.filter((b) => b.type === '外部借阅'); break;
      case 'return':    data = data.filter((b) => b.flowStatus === '已完成'); break;
    }
    if (searchText) {
      data = data.filter((b) =>
        b.sn.includes(searchText) || b.title.includes(searchText) ||
        b.borrower.includes(searchText) || b.ano.includes(searchText)
      );
    }
    if (statusFilter && type !== 'return') data = data.filter((b) => b.flowStatus === statusFilter);
    if (typeFilter) data = data.filter((b) => b.type === typeFilter);
    if (type === 'return' && returnFilter) data = data.filter((b) => b.returnStatus === returnFilter);
    // Apply-specific filters
    if (type === 'apply') {
      if (applyBorrower) data = data.filter((b) => b.borrower.includes(applyBorrower));
      if (applyTitle) data = data.filter((b) => b.title.includes(applyTitle));
      if (applySecLv) data = data.filter((b) => b.secLv === applySecLv);
      if (applyStatus) data = data.filter((b) => b.flowStatus === applyStatus);
      if (applyArchiveType) data = data.filter((b) => b.archiveType === applyArchiveType);
      if (applyDateFrom) data = data.filter((b) => b.applyDate >= applyDateFrom);
      if (applyDateTo) data = data.filter((b) => b.applyDate <= applyDateTo);
    }
    return data;
  }, [borrowApply, type, searchText, statusFilter, typeFilter]);

  const columns: ColumnsType<BorrowApply> = [
    { title: '借阅编号', dataIndex: 'sn', width: 130 },
    { title: '流程状态', dataIndex: 'flowStatus', width: 90,
      render: (v: string) => <Tag color={flowColors[v] || 'default'}>{v}</Tag> },
    { title: '借阅人', dataIndex: 'borrower', width: 80 },
    { title: '申请日期', dataIndex: 'applyDate', width: 100 },
    { title: '预计归还', dataIndex: 'returnDate', width: 100 },
    { title: '借阅类型', dataIndex: 'type', width: 90 },
    { title: '档案类型', dataIndex: 'archiveType', width: 90,
      render: (v: string) => v ? <Tag color={v === '电子档案' ? 'blue' : 'green'}>{v}</Tag> : '-' },
    { title: '档案号', dataIndex: 'ano', width: 120 },
    { title: '档案标题', dataIndex: 'title', width: 200, ellipsis: true },
    { title: '密级', dataIndex: 'secLv', width: 70,
      render: (v: string) => <Tag color={secColors[v]}>{v}</Tag> },
    ...(type === 'return' ? [{
      title: '归还状态', dataIndex: 'returnStatus', width: 100,
      render: (v: string) => v === 'returned'
        ? <Tag color="green">已归还</Tag>
        : <Tag color="orange">待归还</Tag>,
    }] : []),
    {
      title: '操作', key: 'actions', width: 250, fixed: 'right' as const,
      render: (_, record) => {
        const acts: React.ReactNode[] = [];
        if (type === 'pending') {
          acts.push(
            <Button key="v" type="link" size="small" icon={<EyeOutlined />}
              onClick={() => { setDetailItem(record); setDetailOpen(true); }}>审核</Button>
          );
        } else {
          acts.push(
            <Button key="v" type="link" size="small" icon={<EyeOutlined />}
              onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          );
        }
        if (type === 'return' && record.returnStatus !== 'returned') {
          acts.push(
            <Popconfirm key="ret" title="确认归还该档案？" onConfirm={() => {
              updateBorrowApply(record.sn, {
                returnStatus: 'returned',
                returnTime: new Date().toLocaleString('zh-CN'),
              } as any);
              message.success('已确认归还');
            }}>
              <Button type="link" size="small" icon={<CheckCircleOutlined />} style={{ color: '#52c41a' }}>
                确认归还
              </Button>
            </Popconfirm>
          );
        }
        if (type !== 'pending' && type !== 'return') {
          acts.push(
            <Popconfirm key="d" title="确定删除?" onConfirm={() => { deleteBorrowApply(record.sn); message.success('删除成功'); }}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
            </Popconfirm>
          );
        }
        return <Space size="small">{acts}</Space>;
      },
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      const processed: any = {};
      for (const [k, v] of Object.entries(values)) {
        processed[k] = (k === 'applyDate' || k === 'returnDate') && v ? dayjs(v as any).format('YYYY-MM-DD') : v;
      }
      if (editingItem) {
        updateBorrowApply(editingItem.sn, processed);
        message.success('更新成功');
      } else {
        const sn = `JY-2026-${String(borrowApply.length + 1).padStart(3, '0')}`;
        // Create borrow record first
        addBorrowApply({ ...processed, sn, flowStatus: '审批中' } as BorrowApply);
        // Then try to create approval instance (non-blocking)
        try {
          const archive = ledger.find(a => a.code === processed.ano);
          const category = archive?.cat1 || '';
          const flow = category ? approvalStore.flows?.find(f => f.categories.includes(category) && f.status === '启用') : null;
          if (flow) {
            const apSn = `AP-${String((approvalStore.instances?.length || 0) + 1).padStart(3, '0')}`;
            const inst = {
              id: apSn, flowId: flow.id, flowName: flow.name,
              archiveCode: processed.ano || '', archiveTitle: processed.title || '',
              category, applicant: processed.borrower || '',
              applyDate: processed.applyDate || '', currentLevel: 1,
              steps: flow.steps.map(s => ({
                level: s.level, name: s.name, mode: s.mode, approvers: [...s.approvers],
                results: [], status: 'pending' as const,
              })),
              status: 'pending' as const, cc: [...(flow.cc || [])], ccRead: [], finishTime: '',
            };
            approvalStore.addInstance(inst);
            updateBorrowApply(sn, { approvalId: apSn } as any);
          }
        } catch (e) { /* ignore approval creation errors */ }
        message.success('提交成功');
      }
      setDrawerOpen(false); form.resetFields(); setEditingItem(null);
    });
  };

  const onSelectArchive = (code: string) => {
    const arch = ledger.find((a) => a.code === code);
    if (arch) {
      form.setFieldsValue({ title: arch.title, secLv: arch.secLv });
    }
  };

  return (
    <div>
      <h2 className="page-title">{title}</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          {type === 'apply' && (
            <Button type="primary" icon={<PlusOutlined />}
              onClick={() => { setEditingItem(null); form.resetFields(); setDrawerOpen(true); }}>新建借阅申请</Button>
          )}
          <Button icon={<ExportOutlined />}>导出</Button>
        </div>
        <div className="toolbar-right">
          {type !== 'electronic' && type !== 'physical' && type !== 'apply' && (
            <Select allowClear placeholder="流程状态" style={{ width: 110 }}
              value={statusFilter || undefined} onChange={(v) => setStatusFilter(v || '')}>
              <Option value="审批中">审批中</Option><Option value="已完成">已完成</Option><Option value="驳回">驳回</Option>
            </Select>
          )}
          {type !== 'electronic' && type !== 'physical' && type !== 'apply' && (
            <Select allowClear placeholder="借阅类型" style={{ width: 110 }}
              value={typeFilter || undefined} onChange={(v) => setTypeFilter(v || '')}>
              <Option value="内部借阅">内部借阅</Option><Option value="外部借阅">外部借阅</Option>
            </Select>
          )}
          {type === 'return' && (
            <Select allowClear placeholder="归还状态" style={{ width: 110 }}
              value={returnFilter || undefined} onChange={(v) => setReturnFilter(v || '')}>
              <Option value="returned">已归还</Option><Option value="pending">待归还</Option>
            </Select>
          )}
          <Input placeholder="搜索..." prefix={<SearchOutlined />}
            value={searchText} onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }} allowClear />
        </div>
      </div>

      {type === 'return' && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          {[
            { l: '总记录', v: borrowApply.filter(b => b.flowStatus === '已完成').length, color: '#1677ff', bg: '#e6f4ff' },
            { l: '已归还', v: borrowApply.filter(b => b.returnStatus === 'returned').length, color: '#52c41a', bg: '#f6ffed' },
            { l: '待归还', v: borrowApply.filter(b => b.flowStatus === '已完成' && b.returnStatus !== 'returned').length, color: '#fa8c16', bg: '#fff7e6' },
          ].map((s) => (
            <div key={s.l} style={{ flex: 1, background: s.bg, borderRadius: 8, padding: '12px 18px', borderLeft: `3px solid ${s.color}` }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.v}</div>
              <div style={{ fontSize: 13, color: '#8c8c8c' }}>{s.l}</div>
            </div>
          ))}
        </div>
      )}

      {type === 'apply' && (
        <div className="card-wrapper" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr', gap: 12 }}>
            <div>
              <div style={{ marginBottom: 4, fontSize: 13, fontWeight: 500 }}>借阅人</div>
              <Select allowClear placeholder="全部" style={{ width: '100%' }} value={applyBorrower || undefined} onChange={v => setApplyBorrower(v || '')}>
                {[...new Set(borrowApply.map(b => b.borrower))].map(v => <Option key={v} value={v}>{v}</Option>)}
              </Select>
            </div>
            <div>
              <div style={{ marginBottom: 4, fontSize: 13, fontWeight: 500 }}>借阅类型</div>
              <Select allowClear placeholder="全部" style={{ width: '100%' }} value={typeFilter || undefined} onChange={v => setTypeFilter(v || '')}>
                <Option value="内部借阅">内部借阅</Option><Option value="外部借阅">外部借阅</Option>
              </Select>
            </div>
            <div>
              <div style={{ marginBottom: 4, fontSize: 13, fontWeight: 500 }}>密级</div>
              <Select allowClear placeholder="全部" style={{ width: '100%' }} value={applySecLv || undefined} onChange={v => setApplySecLv(v || '')}>
                {['公开','内部','秘密','机密','绝密'].map(v => <Option key={v} value={v}>{v}</Option>)}
              </Select>
            </div>
            <div>
              <div style={{ marginBottom: 4, fontSize: 13, fontWeight: 500 }}>档案类型</div>
              <Select allowClear placeholder="全部" style={{ width: '100%' }} value={applyArchiveType || undefined} onChange={v => setApplyArchiveType(v || '')}>
                <Option value="电子档案">电子档案</Option><Option value="实物档案">实物档案</Option>
              </Select>
            </div>
            <div>
              <div style={{ marginBottom: 4, fontSize: 13, fontWeight: 500 }}>审核状态</div>
              <Select allowClear placeholder="全部" style={{ width: '100%' }} value={applyStatus || undefined} onChange={v => setApplyStatus(v || '')}>
                <Option value="审批中">审批中</Option><Option value="已完成">已完成</Option><Option value="驳回">驳回</Option>
              </Select>
            </div>
            <div>
              <div style={{ marginBottom: 4, fontSize: 13, fontWeight: 500 }}>申请日期</div>
              <DatePicker.RangePicker
                style={{ width: '100%' }}
                value={applyDateFrom && applyDateTo ? [dayjs(applyDateFrom), dayjs(applyDateTo)] : null}
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    setApplyDateFrom(dates[0].format('YYYY-MM-DD'));
                    setApplyDateTo(dates[1].format('YYYY-MM-DD'));
                  } else {
                    setApplyDateFrom('');
                    setApplyDateTo('');
                  }
                }}
              />
            </div>
          </div>
          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <Button onClick={() => { setApplyBorrower(''); setTypeFilter(''); setApplySecLv(''); setApplyArchiveType(''); setApplyStatus(''); setApplyDateFrom(''); setApplyDateTo(''); }}>重置</Button>
          </div>
        </div>
      )}

      <Table columns={columns} dataSource={filteredData} rowKey="sn" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      {/* Form Drawer */}
      <Drawer title={editingItem ? '编辑借阅申请' : '新建借阅申请'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }} width={550}>
        <Form form={form} layout="vertical">
          <Form.Item name="borrower" label="借阅人" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="type" label="借阅类型" initialValue="内部借阅" rules={[{ required: true }]}>
            <Select><Option value="内部借阅">内部借阅</Option><Option value="外部借阅">外部借阅</Option></Select>
          </Form.Item>
          <Form.Item name="archiveType" label="档案类型" initialValue="电子档案" rules={[{ required: true }]}>
            <Select><Option value="电子档案">电子档案</Option><Option value="实物档案">实物档案</Option></Select>
          </Form.Item>
          <Form.Item name="ano" label="档案编号" rules={[{ required: true }]}>
            <Select showSearch placeholder="选择档案" allowClear onChange={onSelectArchive}
              options={ledger.map((a) => ({ label: `${a.code} - ${a.title}`, value: a.code }))} />
          </Form.Item>
          <Form.Item name="title" label="档案标题"><Input disabled /></Form.Item>
          <Form.Item name="secLv" label="保密等级"><Input disabled /></Form.Item>
          <Form.Item name="applyDate" label="申请日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="returnDate" label="预计归还日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} /></Form.Item>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>提交申请</Button>
        </div>
      </Drawer>

      {/* Detail Drawer */}
      <Drawer title={type === 'pending' ? '借阅审核' : '借阅详情'} open={detailOpen} onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={550}>
        {detailItem && (<>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="借阅编号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="流程状态"><Tag color={flowColors[detailItem.flowStatus]}>{detailItem.flowStatus}</Tag></Descriptions.Item>
            <Descriptions.Item label="借阅人">{detailItem.borrower}</Descriptions.Item>
            <Descriptions.Item label="借阅类型">{detailItem.type}</Descriptions.Item>
            <Descriptions.Item label="档案类型">{detailItem.archiveType || '-'}</Descriptions.Item>
            <Descriptions.Item label="申请日期">{detailItem.applyDate}</Descriptions.Item>
            <Descriptions.Item label="预计归还">{detailItem.returnDate}</Descriptions.Item>
            {type === 'return' && detailItem.returnTime && (
              <Descriptions.Item label="实际归还">{detailItem.returnTime}</Descriptions.Item>
            )}
            <Descriptions.Item label="档案编号">{detailItem.ano}</Descriptions.Item>
            <Descriptions.Item label="密级"><Tag color={secColors[detailItem.secLv]}>{detailItem.secLv}</Tag></Descriptions.Item>
            <Descriptions.Item label="档案标题" span={2}>{detailItem.title}</Descriptions.Item>
          </Descriptions>

          {/* Approval timeline - hide for return type */}
          {type !== 'return' && (() => {
            const approvalId = detailItem.approvalId || approvalStore.instances.find(i => i.archiveCode === detailItem.ano)?.id;
            if (!approvalId) return null;
            const inst = approvalStore.instances.find(i => i.id === approvalId);
            if (!inst) return null;
            return (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontWeight: 500, marginBottom: 8 }}>审核流程 - {inst.flowName}</div>
                <Timeline
                  items={inst.steps.map(step => ({
                    color: step.status === 'approved' ? 'green' : step.status === 'rejected' ? 'red' : 'blue',
                    children: (
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>
                          {step.name}
                          <Tag color={step.status === 'approved' ? 'green' : step.status === 'rejected' ? 'red' : 'orange'} style={{ marginLeft: 8 }}>
                            {step.status === 'approved' ? '通过' : step.status === 'rejected' ? '驳回' : '待审批'}
                          </Tag>
                          <Tag style={{ marginLeft: 4, fontSize: 11 }}>{step.mode === 'joint' ? '会审' : '单审'}</Tag>
                        </div>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>审批人：{step.approvers.join('、')}</div>
                        {step.results.map((r, i) => (
                          <div key={i} style={{ fontSize: 12, marginTop: 4 }}>
                            {r.approver}：<Tag color={r.action === 'approved' ? 'green' : 'red'}>{r.action === 'approved' ? '✓通过' : '✗驳回'}</Tag>
                            {r.comment && <span style={{ color: '#8c8c8c' }}> — {r.comment}</span>}
                            <span style={{ marginLeft: 8, color: '#bbb' }}>{r.time}</span>
                          </div>
                        ))}
                      </div>
                    ),
                  }))}
                />
              </div>
            );
          })()}

          {detailItem.flowStatus === '审批中' && type === 'pending' && (
            <div style={{ marginTop: 20, display: 'flex', gap: 12, justifyContent: 'center' }}>
              <Button type="primary" icon={<CheckCircleOutlined />}
                onClick={() => {
                  updateBorrowApply(detailItem.sn, { flowStatus: '已完成' });
                  if (detailItem.approvalId) {
                    const inst = approvalStore.instances.find(i => i.id === detailItem.approvalId);
                    if (inst) {
                      approvalStore.submitApproval(inst.id, inst.currentLevel, {
                        approver: '赵刚', action: 'approved', comment: '同意借阅',
                        time: new Date().toLocaleString('zh-CN'),
                      });
                    }
                  }
                  setDetailItem({ ...detailItem, flowStatus: '已完成' });
                  message.success('已批准');
                }}>批准申请</Button>
              <Button danger icon={<CloseCircleOutlined />}
                onClick={() => {
                  updateBorrowApply(detailItem.sn, { flowStatus: '驳回' });
                  if (detailItem.approvalId) {
                    const inst = approvalStore.instances.find(i => i.id === detailItem.approvalId);
                    if (inst) {
                      approvalStore.submitApproval(inst.id, inst.currentLevel, {
                        approver: '赵刚', action: 'rejected', comment: '材料不全',
                        time: new Date().toLocaleString('zh-CN'),
                      });
                    }
                  }
                  setDetailItem({ ...detailItem, flowStatus: '驳回' });
                  message.success('已驳回');
                }}>驳回申请</Button>
            </div>
          )}
        </>)}
      </Drawer>
    </div>
  );
};

export default BorrowingList;

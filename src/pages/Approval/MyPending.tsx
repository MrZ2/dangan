import React, { useState, useMemo } from 'react';
import {
  Table, Button, Tag, Drawer, Input, Timeline, Radio, message, Select, Descriptions,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useArchiveStore } from '@/store/useArchiveStore';
import type { ApprovalInstance, ApprovalType } from '@/types/approval';

const { TextArea } = Input;
const { Option } = Select;

const statusLabel: Record<string, string> = { pending: '审批中', approved: '已通过', rejected: '已驳回' };

const typeLabel: Record<string, { color: string; text: string }> = {
  add: { color: 'green', text: '档案增加' },
  borrow: { color: 'blue', text: '借阅审核' },
};

const currentUser = '赵刚';

const MyPending: React.FC = () => {
  const store = useApprovalStore();
  const { instances, submitApproval } = store;

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<ApprovalInstance | null>(null);
  const [approveAction, setApproveAction] = useState<'approved' | 'rejected'>('approved');
  const [comment, setComment] = useState('');
  const [typeFilter, setTypeFilter] = useState<ApprovalType | ''>('');

  // Only show instances where current user is an approver at the current pending step
  const myPending = useMemo(() => {
    return instances.filter(i => {
      if (i.status !== 'pending') return false;
      if (typeFilter && (i.type || 'borrow') !== typeFilter) return false;
      const step = i.steps.find(s => s.level === i.currentLevel);
      return step && step.approvers.includes(currentUser);
    });
  }, [instances, typeFilter]);

  const columns: ColumnsType<ApprovalInstance> = [
    { title: '审批ID', dataIndex: 'id', width: 100 },
    {
      title: '审批类型', dataIndex: 'type', width: 100,
      render: (v: ApprovalType) => {
        const t = typeLabel[v] || typeLabel.borrow;
        return <Tag color={t.color}>{t.text}</Tag>;
      },
    },
    { title: '档案名称', dataIndex: 'archiveTitle', width: 200, ellipsis: true },
    { title: '档案号', dataIndex: 'archiveCode', width: 120 },
    { title: '申请人', dataIndex: 'applicant', width: 80 },
    {
      title: '审核状态', dataIndex: 'status', width: 90,
      render: (v: string) => <Tag color="orange">{statusLabel[v]}</Tag>,
    },
    { title: '申请时间', dataIndex: 'applyDate', width: 150 },
    {
      title: '操作', key: 'actions', width: 100, fixed: 'right' as const,
      render: (_, record) => (
        <Button type="primary" size="small"
          onClick={() => { setDetailItem(record); setDetailOpen(true); setApproveAction('approved'); setComment(''); }}>
          审批
        </Button>
      ),
    },
  ];

  const handleSubmit = () => {
    if (!detailItem) return;
    if (approveAction === 'rejected' && !comment.trim()) {
      message.warning('驳回时必须填写理由');
      return;
    }
    submitApproval(detailItem.id, detailItem.currentLevel, {
      approver: currentUser,
      action: approveAction,
      comment,
      time: new Date().toLocaleString('zh-CN'),
    });
    // 同步更新关联档案条目的审批状态
    const updated = useApprovalStore.getState().instances.find(i => i.id === detailItem.id);
    if (updated) {
      const as = updated.status === 'approved' ? '已通过' : updated.status === 'rejected' ? '已驳回' : '审批中';
      const arcStore = useArchiveStore.getState();
      if (updated.type === 'add') {
        // 按 approvalId 在预归档/接收建档/台账中查找并更新
        const paItem = arcStore.preArchive.find(p => p.approvalId === updated.id);
        if (paItem) arcStore.updatePreArchive(paItem.sn, { approvalStatus: as });
        const raItem = arcStore.receiveArchives.find(r => r.approvalId === updated.id);
        if (raItem) arcStore.updateReceiveArchive(raItem.sn, { approvalStatus: as });
        const ldItem = arcStore.ledger.find(l => l.approvalId === updated.id);
        if (ldItem) arcStore.updateLedgerItem(ldItem.sn, { approvalStatus: as });
      } else if (updated.type === 'borrow') {
        // 同步借阅申请 flowStatus
        const borrowItem = arcStore.borrowApply.find(b => b.approvalId === updated.id || b.ano === updated.archiveCode);
        if (borrowItem) {
          const flowStatus = updated.status === 'approved' ? '已完成' : updated.status === 'rejected' ? '驳回' : '审批中';
          arcStore.updateBorrowApply(borrowItem.sn, { flowStatus } as any);
        }
      }
    }
    message.success(approveAction === 'approved' ? '已通过' : '已驳回');
    setDetailOpen(false);
    setDetailItem(null);
    setComment('');
  };

  return (
    <div>
      <h2 className="page-title">待我审批</h2>

      <div className="toolbar">
        <div className="toolbar-left" />
        <div className="toolbar-right">
          <Select
            allowClear placeholder="类型筛选" style={{ width: 120 }}
            value={typeFilter || undefined}
            onChange={(v) => setTypeFilter(v || '')}
          >
            <Option value="add">档案增加</Option>
            <Option value="borrow">借阅审核</Option>
          </Select>
        </div>
      </div>

      <Table columns={columns} dataSource={myPending} rowKey="id" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle"
        locale={{ emptyText: '暂无待审批记录' }} />

      <Drawer title="审核" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={650}>
        {detailItem && (() => {
          const arcStore = useArchiveStore.getState();
          const linked = arcStore.preArchive.find(p => p.approvalId === detailItem.id)
            || arcStore.receiveArchives.find(r => r.approvalId === detailItem.id)
            || arcStore.ledger.find(l => l.approvalId === detailItem.id);

          return (
          <div>
            {/* 档案完整信息 */}
            {linked && (
              <>
                <div style={{ fontWeight: 500, marginBottom: 8, fontSize: 14 }}>档案信息</div>
                <Descriptions column={2} bordered size="small" style={{ marginBottom: 20 }}>
                  <Descriptions.Item label="流水号">{(linked as any).sn}</Descriptions.Item>
                  <Descriptions.Item label="档案号">{(linked as any).code || '-'}</Descriptions.Item>
                  <Descriptions.Item label="文件标题" span={2}>{linked.title}</Descriptions.Item>
                  <Descriptions.Item label="年度">{linked.year}</Descriptions.Item>
                  <Descriptions.Item label="文件日期">{linked.fileDate || '-'}</Descriptions.Item>
                  <Descriptions.Item label="一级类目">{linked.cat1 || '-'}</Descriptions.Item>
                  <Descriptions.Item label="二级类目">{linked.cat2 || '-'}</Descriptions.Item>
                  <Descriptions.Item label="份数">{linked.copies || 1}</Descriptions.Item>
                  <Descriptions.Item label="密级">{(linked as any).secLv || '内部'}</Descriptions.Item>
                  <Descriptions.Item label="提交人">{(linked as any).submitter || '-'}</Descriptions.Item>
                  <Descriptions.Item label="提交时间">{(linked as any).submitTime || '-'}</Descriptions.Item>
                </Descriptions>
              </>
            )}

            {/* 审批信息 */}
            <div style={{ marginBottom: 20, padding: 12, background: '#fafafa', borderRadius: 8 }}>
              <div style={{ fontSize: 13, color: '#8c8c8c' }}>
                {detailItem.id}
                <Tag color={(typeLabel[detailItem.type] || typeLabel.borrow).color} style={{ marginLeft: 8 }}>
                  {(typeLabel[detailItem.type] || typeLabel.borrow).text}
                </Tag>
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, margin: '4px 0' }}>{detailItem.archiveTitle}</div>
              <div>档案号：{detailItem.archiveCode} · 申请人：{detailItem.applicant}</div>
              <div style={{ marginTop: 4 }}>抄送：{detailItem.cc?.join('、') || '无'}</div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontWeight: 500, marginBottom: 8 }}>审批进度</div>
              <Timeline
                items={detailItem.steps.map((step) => ({
                  color: step.status === 'approved' ? 'green' : step.status === 'rejected' ? 'red' : 'blue',
                  children: (
                    <div>
                      <div style={{ fontWeight: 500 }}>
                        第{step.level}级 · {step.name}
                        <Tag color={step.status === 'approved' ? 'green' : step.status === 'rejected' ? 'red' : 'orange'} style={{ marginLeft: 8 }}>
                          {step.status === 'approved' ? '通过' : step.status === 'rejected' ? '驳回' : '待审批'}
                        </Tag>
                        <Tag style={{ marginLeft: 4 }}>{step.mode === 'joint' ? '会审' : '单审'}</Tag>
                      </div>
                      {step.results.map((r, i) => (
                        <div key={i} style={{ fontSize: 12, marginTop: 4 }}>
                          {r.approver}：<Tag color={r.action === 'approved' ? 'green' : 'red'}>{r.action === 'approved' ? '通过' : '驳回'}</Tag>
                          {r.comment && <span style={{ color: '#8c8c8c' }}> — {r.comment}</span>}
                        </div>
                      ))}
                    </div>
                  ),
                }))}
              />
            </div>

            <div style={{ padding: 16, background: '#f6ffed', borderRadius: 8 }}>
              <div style={{ fontWeight: 500, marginBottom: 12 }}>审批操作</div>
              <Radio.Group value={approveAction} onChange={(e) => setApproveAction(e.target.value)} style={{ marginBottom: 12 }}>
                <Radio.Button value="approved" style={{ color: '#52c41a' }}><CheckCircleOutlined /> 通过</Radio.Button>
                <Radio.Button value="rejected" style={{ color: '#ff4d4f' }}><CloseCircleOutlined /> 驳回</Radio.Button>
              </Radio.Group>
              <TextArea rows={3} placeholder={approveAction === 'rejected' ? '驳回理由（必填）' : '审批意见（选填）'} value={comment} onChange={(e) => setComment(e.target.value)} />
              <div style={{ marginTop: 12, textAlign: 'right' }}>
                <Button type="primary" onClick={handleSubmit}>提交审批</Button>
              </div>
            </div>
          </div>
          );
        })()}
      </Drawer>
    </div>
  );
};

export default MyPending;

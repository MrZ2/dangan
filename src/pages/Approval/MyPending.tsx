import React, { useState, useMemo } from 'react';
import {
  Table, Button, Tag, Space, Drawer, Input, Timeline, Radio, message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useApprovalStore } from '@/store/useApprovalStore';
import type { ApprovalInstance, ApprovalAction } from '@/types/approval';

const { TextArea } = Input;

const statusColor: Record<string, string> = { pending: 'orange', approved: 'green', rejected: 'red' };
const statusLabel: Record<string, string> = { pending: '审批中', approved: '已通过', rejected: '已驳回' };

const currentUser = '赵刚';

const MyPending: React.FC = () => {
  const store = useApprovalStore();
  const { instances, submitApproval } = store;

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<ApprovalInstance | null>(null);
  const [approveAction, setApproveAction] = useState<'approved' | 'rejected'>('approved');
  const [comment, setComment] = useState('');

  // Only show instances where current user is an approver at the current pending step
  const myPending = useMemo(() => {
    return instances.filter(i => {
      if (i.status !== 'pending') return false;
      const step = i.steps.find(s => s.level === i.currentLevel);
      return step && step.approvers.includes(currentUser);
    });
  }, [instances]);

  const columns: ColumnsType<ApprovalInstance> = [
    { title: '审批ID', dataIndex: 'id', width: 100 },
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
    message.success(approveAction === 'approved' ? '已通过' : '已驳回');
    setDetailOpen(false);
    setDetailItem(null);
    setComment('');
  };

  return (
    <div>
      <h2 className="page-title">待我审批</h2>

      <Table columns={columns} dataSource={myPending} rowKey="id" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle"
        locale={{ emptyText: '暂无待审批记录' }} />

      <Drawer title="审批处理" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <div>
            <div style={{ marginBottom: 20, padding: 12, background: '#fafafa', borderRadius: 8 }}>
              <div style={{ fontSize: 13, color: '#8c8c8c' }}>{detailItem.id}</div>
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
        )}
      </Drawer>
    </div>
  );
};

export default MyPending;

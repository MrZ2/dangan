import React, { useState, useMemo } from 'react';
import { Table, Button, Tag, Space, Select, Input, Drawer, Timeline } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { useApprovalStore } from '@/store/useApprovalStore';
import type { ApprovalInstance } from '@/types/approval';

const { Option } = Select;

const statusColor: Record<string, string> = { pending: 'orange', approved: 'green', rejected: 'red' };
const statusLabel: Record<string, string> = { pending: '审批中', approved: '已通过', rejected: '已驳回' };

const ApprovalRecords: React.FC = () => {
  const store = useApprovalStore();
  const { instances } = store;
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<ApprovalInstance | null>(null);

  const filtered = useMemo(() => {
    return instances.filter(i => {
      if (statusFilter && i.status !== statusFilter) return false;
      if (searchText && !i.archiveTitle.includes(searchText) && !i.id.includes(searchText) && !i.applicant.includes(searchText)) return false;
      return true;
    });
  }, [instances, statusFilter, searchText]);

  const columns: ColumnsType<ApprovalInstance> = [
    { title: '审批ID', dataIndex: 'id', width: 100 },
    { title: '档案名称', dataIndex: 'archiveTitle', width: 200, ellipsis: true },
    { title: '档案号', dataIndex: 'archiveCode', width: 120 },
    { title: '申请人', dataIndex: 'applicant', width: 80 },
    {
      title: '审核状态', dataIndex: 'status', width: 90,
      render: (v: string) => <Tag color={statusColor[v]}>{statusLabel[v]}</Tag>,
    },
    { title: '申请时间', dataIndex: 'applyDate', width: 150 },
    {
      title: '操作', key: 'actions', width: 80, fixed: 'right' as const,
      render: (_, record) => (
        <Button type="link" size="small" icon={<EyeOutlined />}
          onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
      ),
    },
  ];

  return (
    <div>
      <h2 className="page-title">审批记录</h2>
      <div className="toolbar">
        <div className="toolbar-left" />
        <div className="toolbar-right">
          <Select allowClear placeholder="状态筛选" style={{ width: 110 }}
            value={statusFilter || undefined} onChange={(v) => setStatusFilter(v || '')}>
            <Option value="pending">审批中</Option>
            <Option value="approved">已通过</Option>
            <Option value="rejected">已驳回</Option>
          </Select>
          <Input placeholder="搜索..." prefix={<SearchOutlined />}
            value={searchText} onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }} allowClear />
        </div>
      </div>
      <Table columns={columns} dataSource={filtered} rowKey="id" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title="审批详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <div>
            <div style={{ marginBottom: 20, padding: 12, background: '#fafafa', borderRadius: 8 }}>
              <div style={{ fontSize: 13, color: '#8c8c8c' }}>{detailItem.id} · {detailItem.flowName}</div>
              <div style={{ fontSize: 15, fontWeight: 600, margin: '4px 0' }}>{detailItem.archiveTitle}</div>
              <div>档案号：{detailItem.archiveCode} · 申请人：{detailItem.applicant} · {detailItem.applyDate}</div>
              <div>抄送：{detailItem.cc?.join('、') || '无'}</div>
              <div style={{ marginTop: 4 }}>
                状态：<Tag color={statusColor[detailItem.status]}>{statusLabel[detailItem.status]}</Tag>
              </div>
            </div>
            <div style={{ fontWeight: 500, marginBottom: 8 }}>审批时间线</div>
            <Timeline
              items={detailItem.steps.map((step) => ({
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
                          {r.action === 'approved' ? '✓ 通过' : '✗ 驳回'}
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

export default ApprovalRecords;

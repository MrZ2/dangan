import React, { useState, useMemo } from 'react';
import { Table, Button, Tag, Select, Input, Drawer, Timeline, DatePicker, Descriptions } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useArchiveStore } from '@/store/useArchiveStore';
import type { ApprovalInstance, ApprovalType } from '@/types/approval';

const { Option } = Select;

const statusColor: Record<string, string> = { pending: 'orange', approved: 'green', rejected: 'red' };
const statusLabel: Record<string, string> = { pending: '审批中', approved: '已通过', rejected: '已驳回' };

const typeLabel: Record<string, { color: string; text: string }> = {
  add: { color: 'green', text: '档案增加' },
  borrow: { color: 'blue', text: '借阅审核' },
};

const ApprovalRecords: React.FC = () => {
  const store = useApprovalStore();
  const { instances } = store;
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<ApprovalType | ''>('');
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<ApprovalInstance | null>(null);

  const filtered = useMemo(() => {
    return instances.filter(i => {
      if (statusFilter && i.status !== statusFilter) return false;
      if (typeFilter && (i.type || 'borrow') !== typeFilter) return false;
      if (searchText && !i.archiveTitle.includes(searchText) && !i.id.includes(searchText) && !i.applicant.includes(searchText)) return false;
      if (dateRange && dateRange[0] && dateRange[1]) {
        const d = dayjs(i.applyDate);
        if (d.isBefore(dateRange[0], 'day') || d.isAfter(dateRange[1], 'day')) return false;
      }
      return true;
    });
  }, [instances, statusFilter, typeFilter, searchText, dateRange]);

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
      render: (v: string) => <Tag color={statusColor[v]}>{statusLabel[v]}</Tag>,
    },
    { title: '申请时间', dataIndex: 'applyDate', width: 150 },
    {
      title: '操作', key: 'actions', width: 80, fixed: 'right' as const,
      render: (_, record) => (
        <Button type="link" size="small" icon={<EyeOutlined />}
          onClick={() => { setDetailItem(record); setDetailOpen(true); }}>审核</Button>
      ),
    },
  ];

  return (
    <div>
      <h2 className="page-title">审批记录</h2>
      <div className="toolbar">
        <div className="toolbar-left" />
        <div className="toolbar-right">
          <Select allowClear placeholder="类型筛选" style={{ width: 110 }}
            value={typeFilter || undefined} onChange={(v) => setTypeFilter(v || '')}>
            <Option value="add">档案增加</Option>
            <Option value="borrow">借阅审核</Option>
          </Select>
          <Select allowClear placeholder="状态筛选" style={{ width: 110 }}
            value={statusFilter || undefined} onChange={(v) => setStatusFilter(v || '')}>
            <Option value="pending">审批中</Option>
            <Option value="approved">已通过</Option>
            <Option value="rejected">已驳回</Option>
          </Select>
          <DatePicker.RangePicker
            placeholder={['开始日期', '结束日期']}
            style={{ width: 240 }}
            value={dateRange as any}
            onChange={(v) => setDateRange(v as any)}
            allowClear
          />
          <Input placeholder="搜索..." prefix={<SearchOutlined />}
            value={searchText} onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }} allowClear />
        </div>
      </div>
      <Table columns={columns} dataSource={filtered} rowKey="id" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title="审核" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={650}>
        {detailItem && (() => {
          const arcStore = useArchiveStore.getState();
          const linked = arcStore.preArchive.find(p => p.approvalId === detailItem.id)
            || arcStore.receiveArchives.find(r => r.approvalId === detailItem.id)
            || arcStore.ledger.find(l => l.approvalId === detailItem.id);
          const borrowLinked = detailItem.type === 'borrow'
            ? arcStore.borrowApply.find(b => b.approvalId === detailItem.id || b.ano === detailItem.archiveCode)
            : null;

          return (
          <div>
            {/* 借阅申请信息 */}
            {borrowLinked && (
              <>
                <div style={{ fontWeight: 500, marginBottom: 8, fontSize: 14 }}>借阅申请信息</div>
                <Descriptions column={2} bordered size="small" style={{ marginBottom: 20 }}>
                  <Descriptions.Item label="借阅编号">{borrowLinked.sn}</Descriptions.Item>
                  <Descriptions.Item label="借阅人">{borrowLinked.borrower}</Descriptions.Item>
                  <Descriptions.Item label="借阅类型">{borrowLinked.type}</Descriptions.Item>
                  <Descriptions.Item label="档案类型">{borrowLinked.archiveType || '-'}</Descriptions.Item>
                  <Descriptions.Item label="申请日期">{borrowLinked.applyDate}</Descriptions.Item>
                  <Descriptions.Item label="预计归还">{borrowLinked.returnDate}</Descriptions.Item>
                  <Descriptions.Item label="档案标题" span={2}>{borrowLinked.title}</Descriptions.Item>
                </Descriptions>
              </>
            )}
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
                {detailItem.id} · {detailItem.flowName}
                <Tag color={(typeLabel[detailItem.type] || typeLabel.borrow).color} style={{ marginLeft: 8 }}>
                  {(typeLabel[detailItem.type] || typeLabel.borrow).text}
                </Tag>
              </div>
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
          );
        })()}
      </Drawer>
    </div>
  );
};

export default ApprovalRecords;

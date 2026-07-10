import React, { useMemo } from 'react';
import { Card, Row, Col, Progress } from 'antd';
import {
  FileTextOutlined, InboxOutlined, BookOutlined, CheckCircleOutlined,
  ClockCircleOutlined, WarningOutlined,
} from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useConfigStore } from '@/store/useConfigStore';
import type { Category } from '@/types/config';

const Dashboard: React.FC = () => {
  const { ledger, preArchive, borrowApply } = useArchiveStore();
  const { warehouses, compactShelves } = useWarehouseStore();
  const { instances } = useApprovalStore();
  const configStore = useConfigStore();
  const categories = (configStore.categories as Category[]).filter(c => c.level === 1);

  const totalArchives = ledger.length;
  const inStock = ledger.filter(a => a.borrowStatus === '在库').length;
  const borrowed = ledger.filter(a => a.borrowStatus === '借出').length;
  const pendingPreArchive = preArchive.filter(p => p.status === 'pending').length;
  const pendingBorrow = borrowApply.filter(b => b.flowStatus === '审批中').length;
  const totalWarehouses = warehouses.length;

  const stats = [
    { title: '档案总数', value: totalArchives, icon: <FileTextOutlined />, color: '#1677ff', bgColor: '#e6f4ff' },
    { title: '在库档案', value: inStock, icon: <CheckCircleOutlined />, color: '#52c41a', bgColor: '#f6ffed' },
    { title: '借出档案', value: borrowed, icon: <BookOutlined />, color: '#d48806', bgColor: '#fffbe6' },
    { title: '待归档文件', value: pendingPreArchive, icon: <InboxOutlined />, color: '#722ed1', bgColor: '#f9f0ff' },
    { title: '待审批借阅', value: pendingBorrow, icon: <ClockCircleOutlined />, color: '#fa8c16', bgColor: '#fff7e6' },
    { title: '库房数量', value: totalWarehouses, icon: <WarningOutlined />, color: '#13c2c2', bgColor: '#e6fffb' },
  ];

  // Archive by category
  const byCategory = useMemo(() => categories.map(c => ({
    name: c.name,
    count: ledger.filter(a => a.cat1 === c.name).length,
  })), [ledger, categories]);

  // Archive by security level
  const bySec = useMemo(() => ['公开', '内部', '秘密', '机密', '绝密'].map(s => ({
    name: s,
    count: ledger.filter(a => a.secLv === s).length,
  })), [ledger]);

  // Borrowing stats
  const borrowStats = useMemo(() => ({
    pending: borrowApply.filter(b => b.flowStatus === '审批中').length,
    done: borrowApply.filter(b => b.flowStatus === '已完成').length,
    rejected: borrowApply.filter(b => b.flowStatus === '驳回').length,
    internal: borrowApply.filter(b => b.type === '内部借阅').length,
    external: borrowApply.filter(b => b.type === '外部借阅').length,
    total: borrowApply.length,
  }), [borrowApply]);

  // Approval stats
  const approvalStats = useMemo(() => ({
    pending: instances.filter(i => i.status === 'pending').length,
    approved: instances.filter(i => i.status === 'approved').length,
    rejected: instances.filter(i => i.status === 'rejected').length,
    total: instances.length,
  }), [instances]);

  // Warehouse usage
  const whUsage = useMemo(() => {
    const totalCap = compactShelves.reduce((s, c) => s + c.cap, 0) || 1;
    const totalUsed = compactShelves.reduce((s, c) => s + c.used, 0);
    return { totalCap, totalUsed, rate: Math.round((totalUsed / totalCap) * 100) };
  }, [compactShelves]);

  const barItem = (label: string, v: number, max: number, color: string) => (
    <div key={label} style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
        <span>{label}</span><span style={{ color: '#8c8c8c' }}>{v} ({Math.round((v / (max || 1)) * 100)}%)</span>
      </div>
      <div style={{ height: 8, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', background: color, borderRadius: 4, width: `${(v / (max || 1)) * 100}%` }} />
      </div>
    </div>
  );

  return (
    <div>
      <h2 className="page-title">数据看板</h2>

      <Row gutter={[12, 12]}>
        {stats.map(stat => (
          <Col xs={12} sm={8} md={4} key={stat.title}>
            <Card hoverable size="small" style={{ borderRadius: 8, borderLeft: `3px solid ${stat.color}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: stat.color, background: stat.bgColor }}>
                  {stat.icon}
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>{stat.title}</div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card title="档案类目分布" size="small" style={{ borderRadius: 8, marginBottom: 16 }}>
            {byCategory.map(c => barItem(c.name, c.count, totalArchives, '#1677ff'))}
          </Card>
        </Col>
        <Col span={8}>
          <Card title="档案密级分布" size="small" style={{ borderRadius: 8, marginBottom: 16 }}>
            {bySec.map(s => barItem(s.name, s.count, totalArchives, s.name === '机密' || s.name === '绝密' ? '#ff4d4f' : '#fa8c16'))}
          </Card>
        </Col>
        <Col span={8}>
          <Card title="库房使用率" size="small" style={{ borderRadius: 8, marginBottom: 16 }}>
            <div style={{ textAlign: 'center', padding: 12 }}>
              <Progress type="circle" percent={whUsage.rate} size={100}
                strokeColor={whUsage.rate > 80 ? '#ff4d4f' : whUsage.rate > 60 ? '#fa8c16' : '#52c41a'} />
              <div style={{ marginTop: 8, fontSize: 13, color: '#8c8c8c' }}>
                已用 {whUsage.totalUsed} / 总容量 {whUsage.totalCap} 册
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="借阅统计" size="small" style={{ borderRadius: 8 }}>
            {[
              { l: '审批中', v: borrowStats.pending, c: '#fa8c16' },
              { l: '已完成', v: borrowStats.done, c: '#52c41a' },
              { l: '已驳回', v: borrowStats.rejected, c: '#ff4d4f' },
            ].map(s => barItem(s.l, s.v, borrowStats.total || 1, s.c))}
            <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
              内部借阅 {borrowStats.internal} · 外部借阅 {borrowStats.external}
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="审批统计" size="small" style={{ borderRadius: 8 }}>
            {[
              { l: '审批中', v: approvalStats.pending, c: '#fa8c16' },
              { l: '已通过', v: approvalStats.approved, c: '#52c41a' },
              { l: '已驳回', v: approvalStats.rejected, c: '#ff4d4f' },
            ].map(s => barItem(s.l, s.v, approvalStats.total || 1, s.c))}
          </Card>
        </Col>
      </Row>

      <Card title="最近档案" size="small" style={{ borderRadius: 8, marginTop: 16 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fafafa', fontSize: 13, fontWeight: 600, color: '#8c8c8c' }}>档案号</th>
              <th style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fafafa', fontSize: 13, fontWeight: 600, color: '#8c8c8c' }}>文件标题</th>
              <th style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fafafa', fontSize: 13, fontWeight: 600, color: '#8c8c8c' }}>类别</th>
              <th style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fafafa', fontSize: 13, fontWeight: 600, color: '#8c8c8c' }}>提交时间</th>
              <th style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fafafa', fontSize: 13, fontWeight: 600, color: '#8c8c8c' }}>借阅状态</th>
            </tr>
          </thead>
          <tbody>
            {ledger.slice(0, 5).map(item => (
              <tr key={item.sn}>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 13 }}>{item.code}</td>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 13 }}>{item.title}</td>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 13 }}>{item.cat1}/{item.cat2}</td>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 13 }}>{item.submitTime}</td>
                <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', fontSize: 13 }}>
                  <span style={{ display: 'inline-block', padding: '1px 8px', borderRadius: 4, fontSize: 12, background: item.borrowStatus === '在库' ? '#f6ffed' : '#fffbe6', color: item.borrowStatus === '在库' ? '#52c41a' : '#d48806' }}>{item.borrowStatus}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

export default Dashboard;

import React, { useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Tag,
  Badge,
  Progress,
  Statistic,
  Avatar,
  Timeline,
  List,
  Typography,
  Divider,
} from 'antd';
import {
  FileTextOutlined,
  InboxOutlined,
  BookOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  AlertOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  HomeOutlined,
  ScheduleOutlined,
  DatabaseOutlined,
  FireOutlined,
  EnvironmentOutlined,
  BarChartOutlined,
  PieChartOutlined,
  HistoryOutlined,
  PlusCircleOutlined,
  FormOutlined,
  AuditOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useConfigStore } from '@/store/useConfigStore';
import type { Category } from '@/types/config';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { ledger = [], preArchive = [], borrowApply = [] } = useArchiveStore();
  const { warehouses = [], archiveBoxes = [], compactShelves = [], inboundOrders = [], outboundOrders = [] } = useWarehouseStore();
  const { instances = [] } = useApprovalStore();
  const configStore = useConfigStore();
  const categories = ((configStore.categories ?? []) as Category[]).filter((c) => c.level === 1);

  // ============ 基础统计 ============
  const totalArchives = ledger.length;
  const inStock = ledger.filter((a) => a.borrowStatus === '在库').length;
  const borrowed = ledger.filter((a) => a.borrowStatus === '借出').length;
  const pendingPreArchive = preArchive.filter((p) => p.status === 'pending').length;
  const pendingBorrow = borrowApply.filter((b) => b.flowStatus === '审批中').length;
  const totalWarehouses = warehouses.length;

  // ============ 库房统计 ============
  const shelfUtilization = useMemo(() => {
    const total = compactShelves.length;
    const occupied = compactShelves.filter((s) => s.occupied === '是').length;
    return { total, occupied, rate: total > 0 ? Math.round((occupied / total) * 100) : 0 };
  }, [compactShelves]);

  // ============ 月度统计 ============
  const monthlyStats = useMemo(() => {
    const currentMonth = dayjs().format('YYYY-MM');
    const lastMonth = dayjs().subtract(1, 'month').format('YYYY-MM');
    const currentCount = ledger.filter((a) => a.submitTime.startsWith(currentMonth)).length;
    const lastCount = ledger.filter((a) => a.submitTime.startsWith(lastMonth)).length;
    return { currentCount, lastCount };
  }, [ledger]);

  // ============ 借阅到期提醒 ============
  const expiryAlerts = useMemo(() => {
    const today = dayjs();
    return borrowApply
      .filter((b) => {
        if (b.flowStatus !== '已完成' || !b.returnDate) return false;
        const daysLeft = dayjs(b.returnDate).diff(today, 'day');
        return daysLeft >= 0 && daysLeft <= 7;
      })
      .sort((a, b) => dayjs(a.returnDate).diff(dayjs(b.returnDate)));
  }, [borrowApply]);

  const overdueBorrows = useMemo(() => {
    const today = dayjs();
    return borrowApply.filter((b) => {
      if (b.flowStatus !== '已完成' || !b.returnDate) return false;
      return dayjs(b.returnDate).isBefore(today);
    });
  }, [borrowApply]);

  // ============ 类目分布 ============
  const byCategory = useMemo(
    () =>
      categories.map((c) => ({
        name: c.name,
        count: ledger.filter((a) => a.cat1 === c.name).length,
      })),
    [ledger, categories]
  );

  // ============ 密级分布 ============
  const bySec = useMemo(
    () =>
      ['公开', '内部', '秘密', '机密', '绝密'].map((s) => ({
        name: s,
        count: ledger.filter((a) => a.secLv === s).length,
      })),
    [ledger]
  );

  // ============ 借阅统计 ============
  const borrowStats = useMemo(
    () => ({
      pending: borrowApply.filter((b) => b.flowStatus === '审批中').length,
      done: borrowApply.filter((b) => b.flowStatus === '已完成').length,
      rejected: borrowApply.filter((b) => b.flowStatus === '驳回').length,
      internal: borrowApply.filter((b) => b.type === '内部借阅').length,
      external: borrowApply.filter((b) => b.type === '外部借阅').length,
      total: borrowApply.length,
    }),
    [borrowApply]
  );

  // ============ 审批统计 ============
  const approvalStats = useMemo(
    () => ({
      pending: instances.filter((i) => i.status === 'pending').length,
      approved: instances.filter((i) => i.status === 'approved').length,
      rejected: instances.filter((i) => i.status === 'rejected').length,
      total: instances.length,
    }),
    [instances]
  );

  // ============ 入库/出库统计 ============
  const warehouseOps = useMemo(() => {
    const inboundCount = inboundOrders.length;
    const outboundCount = outboundOrders.length;
    return { inboundCount, outboundCount };
  }, [inboundOrders, outboundOrders]);

  // ============ 颜色主题配置 ============
  const themeColors = {
    primary: '#1677ff',
    success: '#52c41a',
    warning: '#faad14',
    error: '#ff4d4f',
    info: '#13c2c2',
    purple: '#722ed1',
  };

  // ============ 统计卡片配置 ============
  const statCards = [
    {
      title: '档案总数',
      value: totalArchives,
      icon: <FileTextOutlined style={{ fontSize: 28 }} />,
      color: themeColors.primary,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      trend: monthlyStats.currentCount > monthlyStats.lastCount ? 'up' : 'down',
      trendValue: Math.abs(monthlyStats.currentCount - monthlyStats.lastCount),
      description: '全部在库档案',
    },
    {
      title: '在库档案',
      value: inStock,
      icon: <CheckCircleOutlined style={{ fontSize: 28 }} />,
      color: themeColors.success,
      gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      trend: 'stable' as const,
      trendValue: 0,
      description: `${((inStock / (totalArchives || 1)) * 100).toFixed(1)}% 在库率`,
    },
    {
      title: '借出档案',
      value: borrowed,
      icon: <BookOutlined style={{ fontSize: 28 }} />,
      color: themeColors.warning,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      trend: borrowed > 0 ? 'up' : 'stable',
      trendValue: borrowed,
      description: '当前借出中',
    },
    {
      title: '待归档文件',
      value: pendingPreArchive,
      icon: <InboxOutlined style={{ fontSize: 28 }} />,
      color: themeColors.purple,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      trend: pendingPreArchive > 0 ? 'up' : 'stable',
      trendValue: pendingPreArchive,
      description: '需要处理归档',
    },
    {
      title: '待审批借阅',
      value: pendingBorrow,
      icon: <ClockCircleOutlined style={{ fontSize: 28 }} />,
      color: '#fa8c16',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      trend: pendingBorrow > 0 ? 'up' : 'stable',
      trendValue: pendingBorrow,
      description: '借阅申请审批中',
    },
    {
      title: '库房数量',
      value: totalWarehouses,
      icon: <HomeOutlined style={{ fontSize: 28 }} />,
      color: themeColors.info,
      gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      trend: 'stable' as const,
      trendValue: 0,
      description: `${archiveBoxes.length} 个档案盒`,
    },
  ];

  // ============ 快捷操作卡片 ============
  const quickStats = [
    {
      title: '库房利用率',
      value: shelfUtilization.rate,
      unit: '%',
      icon: <BarChartOutlined />,
      color: shelfUtilization.rate > 80 ? themeColors.error : themeColors.success,
    },
    {
      title: '档案盒总数',
      value: archiveBoxes.length,
      unit: '个',
      icon: <DatabaseOutlined />,
      color: themeColors.primary,
    },
    {
      title: '入库单',
      value: warehouseOps.inboundCount,
      unit: '单',
      icon: <ArrowUpOutlined />,
      color: themeColors.success,
    },
    {
      title: '出库单',
      value: warehouseOps.outboundCount,
      unit: '单',
      icon: <ArrowDownOutlined />,
      color: themeColors.warning,
    },
  ];

  // ============ 渲染统计卡片 ============
  const renderStatCard = (stat: (typeof statCards)[0]) => (
    <Col xs={24} sm={12} md={8} lg={4} key={stat.title}>
      <Card
        hoverable
        style={{
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          transition: 'all 0.3s ease',
          height: '100%',
        }}
        styles={{
          body: { padding: 0 },
        }}
      >
        <div
          style={{
            background: stat.gradient,
            padding: '20px 16px',
            color: '#fff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(10px)',
              }}
            >
              {stat.icon}
            </div>
            {stat.trend !== 'stable' && (
              <Tag
                color={stat.trend === 'up' ? 'success' : 'default'}
                style={{ borderRadius: 12, border: 'none' }}
              >
                {stat.trend === 'up' ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {stat.trendValue}
              </Tag>
            )}
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.2 }}>{stat.value}</div>
            <div style={{ fontSize: 14, opacity: 0.9, marginTop: 4 }}>{stat.title}</div>
          </div>
        </div>
        <div style={{ padding: '12px 16px', background: '#fff' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {stat.description}
          </Text>
        </div>
      </Card>
    </Col>
  );

  // ============ 渲染快捷统计 ============
  const renderQuickStat = (stat: (typeof quickStats)[0]) => (
    <Col xs={12} sm={12} md={6} key={stat.title}>
      <Card
        hoverable
        style={{
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          height: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: `${stat.color}15`,
              color: stat.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
            }}
          >
            {stat.icon}
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>{stat.title}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: stat.color }}>
              {stat.value}
              <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 2, color: '#8c8c8c' }}>
                {stat.unit}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </Col>
  );

  // ============ 进度条配置 ============
  const secLevelColors: Record<string, string> = {
    '公开': '#52c41a',
    '内部': '#1677ff',
    '秘密': '#faad14',
    '机密': '#ff4d4f',
    '绝密': '#722ed1',
  };

  // ============ 渲染进度条 ============
  const renderProgressBar = (label: string, value: number, max: number, color: string) => (
    <div key={label} style={{ marginBottom: 14 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 6,
        }}
      >
        <Text style={{ fontSize: 13 }}>{label}</Text>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {value} ({Math.round((value / (max || 1)) * 100)}%)
        </Text>
      </div>
      <Progress
        percent={Math.round((value / (max || 1)) * 100)}
        showInfo={false}
        strokeColor={color}
        trailColor="#f5f5f5"
        strokeWidth={8}
      />
    </div>
  );

  // ============ 最近活动时间线 ============
  const recentActivities = useMemo(() => {
    const activities: { time: string; content: string; type: 'success' | 'warning' | 'processing' | 'default' }[] = [];

    // 入库记录
    inboundOrders.slice(0, 3).forEach((order) => {
      activities.push({
        time: order.date,
        content: `${order.operator} 执行入库：${order.wh}，${order.boxes.length}个档案盒`,
        type: 'success',
      });
    });

    // 借阅申请
    borrowApply.slice(0, 3).forEach((apply) => {
      activities.push({
        time: apply.applyDate,
        content: `${apply.borrower} 申请借阅：${apply.title}`,
        type: apply.flowStatus === '审批中' ? 'processing' : 'default',
      });
    });

    // 预归档
    preArchive.slice(0, 2).forEach((pre) => {
      activities.push({
        time: pre.submitTime,
        content: `${pre.submitter} 提交预归档：${pre.title}`,
        type: pre.status === 'pending' ? 'warning' : 'success',
      });
    });

    return activities
      .sort((a, b) => dayjs(b.time).valueOf() - dayjs(a.time).valueOf())
      .slice(0, 8);
  }, [inboundOrders, borrowApply, preArchive]);

  return (
    <div style={{ minHeight: '100%' }}>
      {/* 页面标题 */}
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChartOutlined style={{ color: themeColors.primary }} />
          数据看板
        </Title>
        <Text type="secondary" style={{ fontSize: 13 }}>
          档案管理系统的综合数据概览 · {dayjs().format('YYYY年M月D日')}
        </Text>
      </div>

      {/* 快捷操作入口 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {[
          { title: '新建档案', desc: '录入新档案到台账', icon: <PlusCircleOutlined />, color: '#1677ff', bg: '#e6f4ff', route: '/archives/ledger' },
          { title: '预归档处理', desc: `待处理 ${pendingPreArchive} 条`, icon: <FormOutlined />, color: '#722ed1', bg: '#f9f0ff', route: '/receiving/pre' },
          { title: '审批待办', desc: `待审批 ${pendingBorrow} 条`, icon: <AuditOutlined />, color: '#fa8c16', bg: '#fff7e6', route: '/approval/my-pending' },
          { title: '快速借阅', desc: '创建借阅申请', icon: <SwapOutlined />, color: '#13c2c2', bg: '#e6fffb', route: '/borrowing/apply' },
        ].map((action) => (
          <Col xs={24} sm={12} md={6} key={action.title}>
            <Card
              hoverable
              onClick={() => navigate(action.route)}
              style={{
                borderRadius: 12,
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              styles={{ body: { padding: '16px 20px' } }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: action.bg,
                    color: action.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    flexShrink: 0,
                  }}
                >
                  {action.icon}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>{action.title}</div>
                  <Text type="secondary" style={{ fontSize: 12 }}>{action.desc}</Text>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 主要统计卡片 */}
      <Row gutter={[16, 16]}>{statCards.map(renderStatCard)}</Row>

      {/* 到期提醒卡片 */}
      {(expiryAlerts.length > 0 || overdueBorrows.length > 0) && (
        <Row gutter={16} style={{ marginTop: 16 }}>
          {overdueBorrows.length > 0 && (
            <Col xs={24} lg={12}>
              <Card
                size="small"
                style={{
                  borderRadius: 12,
                  borderLeft: `3px solid ${themeColors.error}`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
                title={
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertOutlined style={{ color: themeColors.error }} />
                    <span>逾期借阅提醒</span>
                    <Badge count={overdueBorrows.length} style={{ backgroundColor: themeColors.error }} />
                  </span>
                }
              >
                <List
                  size="small"
                  dataSource={overdueBorrows.slice(0, 5)}
                  renderItem={(b) => {
                    const overdueDays = dayjs().diff(dayjs(b.returnDate), 'day');
                    return (
                      <List.Item
                        style={{ padding: '8px 0' }}
                        extra={
                          <Tag color="red" style={{ borderRadius: 4 }}>
                            逾期{overdueDays}天
                          </Tag>
                        }
                      >
                        <List.Item.Meta
                          avatar={<Avatar style={{ backgroundColor: themeColors.error }} icon={<WarningOutlined />} />}
                          title={<Text strong>{b.sn}</Text>}
                          description={
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              应还日期：{b.returnDate}
                            </Text>
                          }
                        />
                      </List.Item>
                    );
                  }}
                />
              </Card>
            </Col>
          )}
          {expiryAlerts.length > 0 && (
            <Col xs={24} lg={overdueBorrows.length > 0 ? 12 : 24}>
              <Card
                size="small"
                style={{
                  borderRadius: 12,
                  borderLeft: `3px solid ${themeColors.warning}`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
                title={
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ClockCircleOutlined style={{ color: themeColors.warning }} />
                    <span>即将到期借阅</span>
                    <Badge count={expiryAlerts.length} style={{ backgroundColor: themeColors.warning }} />
                  </span>
                }
              >
                <List
                  size="small"
                  dataSource={expiryAlerts.slice(0, 5)}
                  renderItem={(b) => {
                    const daysLeft = dayjs(b.returnDate).diff(dayjs(), 'day');
                    return (
                      <List.Item
                        style={{ padding: '8px 0' }}
                        extra={
                          <Tag color={daysLeft <= 3 ? 'orange' : 'gold'} style={{ borderRadius: 4 }}>
                            {daysLeft === 0 ? '今天到期' : `剩${daysLeft}天`}
                          </Tag>
                        }
                      >
                        <List.Item.Meta
                          avatar={
                            <Avatar style={{ backgroundColor: themeColors.warning }} icon={<ClockCircleOutlined />} />
                          }
                          title={<Text strong>{b.sn}</Text>}
                          description={
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              应还日期：{b.returnDate}
                            </Text>
                          }
                        />
                      </List.Item>
                    );
                  }}
                />
              </Card>
            </Col>
          )}
        </Row>
      )}

      {/* 快捷统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {quickStats.map(renderQuickStat)}
      </Row>

      {/* 统计图表区域 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* 档案类目分布 */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <PieChartOutlined style={{ color: themeColors.primary }} />
                档案类目分布
              </span>
            }
            size="small"
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              height: '100%',
            }}
          >
            {byCategory.map((c, i) => {
              const colors = ['#1677ff', '#52c41a', '#faad14', '#722ed1', '#eb2f96'];
              return renderProgressBar(c.name, c.count, totalArchives, colors[i % colors.length]);
            })}
            {byCategory.length === 0 && <Text type="secondary">暂无数据</Text>}
          </Card>
        </Col>

        {/* 档案密级分布 */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FireOutlined style={{ color: themeColors.error }} />
                档案密级分布
              </span>
            }
            size="small"
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              height: '100%',
            }}
          >
            {bySec.map((s) => renderProgressBar(s.name, s.count, totalArchives, secLevelColors[s.name] || '#1677ff'))}
          </Card>
        </Col>

        {/* 库房利用率 */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <EnvironmentOutlined style={{ color: themeColors.info }} />
                库房利用率
              </span>
            }
            size="small"
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              height: '100%',
            }}
          >
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <Progress
                type="circle"
                percent={shelfUtilization.rate}
                strokeColor={{
                  '0%': themeColors.success,
                  '100%': shelfUtilization.rate > 80 ? themeColors.error : themeColors.primary,
                }}
                format={(percent) => (
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>{percent}%</div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>利用率</div>
                  </div>
                )}
                size={140}
              />
              <Divider style={{ margin: '16px 0 12px' }} />
              <Row>
                <Col span={12}>
                  <Statistic title="总库位" value={shelfUtilization.total} suffix="个" valueStyle={{ fontSize: 18 }} />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="已占用"
                    value={shelfUtilization.occupied}
                    suffix="个"
                    valueStyle={{ fontSize: 18, color: themeColors.warning }}
                  />
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 借阅与审批统计 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOutlined style={{ color: themeColors.primary }} />
                借阅统计
              </span>
            }
            size="small"
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              height: '100%',
            }}
          >
            {[
              { l: '审批中', v: borrowStats.pending, c: themeColors.warning },
              { l: '已完成', v: borrowStats.done, c: themeColors.success },
              { l: '已驳回', v: borrowStats.rejected, c: themeColors.error },
            ].map((s) => renderProgressBar(s.l, s.v, borrowStats.total || 1, s.c))}
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-around' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: themeColors.primary }}>
                  {borrowStats.internal}
                </div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  内部借阅
                </Text>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: themeColors.purple }}>
                  {borrowStats.external}
                </div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  外部借阅
                </Text>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: themeColors.info }}>
                  {borrowStats.total}
                </div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  借阅总数
                </Text>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ScheduleOutlined style={{ color: themeColors.success }} />
                审批统计
              </span>
            }
            size="small"
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              height: '100%',
            }}
          >
            {[
              { l: '审批中', v: approvalStats.pending, c: themeColors.warning },
              { l: '已通过', v: approvalStats.approved, c: themeColors.success },
              { l: '已驳回', v: approvalStats.rejected, c: themeColors.error },
            ].map((s) => renderProgressBar(s.l, s.v, approvalStats.total || 1, s.c))}
            <Divider style={{ margin: '8px 0' }} />
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="审批总数"
                  value={approvalStats.total}
                  suffix="单"
                  valueStyle={{ fontSize: 18 }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="通过率"
                  value={
                    approvalStats.total > 0
                      ? Math.round((approvalStats.approved / approvalStats.total) * 100)
                      : 0
                  }
                  suffix="%"
                  valueStyle={{ fontSize: 18, color: themeColors.success }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="待处理"
                  value={approvalStats.pending}
                  suffix="单"
                  valueStyle={{ fontSize: 18, color: themeColors.warning }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 最近活动和最近档案 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* 最近活动 */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <HistoryOutlined style={{ color: themeColors.primary }} />
                最近活动
              </span>
            }
            size="small"
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              height: '100%',
            }}
          >
            <Timeline
              items={recentActivities.map((a) => ({
                color: a.type === 'success' ? 'green' : a.type === 'processing' ? 'blue' : a.type === 'warning' ? 'orange' : 'gray',
                children: (
                  <div>
                    <div style={{ fontSize: 13 }}>{a.content}</div>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {dayjs(a.time).format('M月D日 HH:mm')}
                    </Text>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>

        {/* 最近档案 */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileTextOutlined style={{ color: themeColors.success }} />
                最近档案
              </span>
            }
            size="small"
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              height: '100%',
            }}
          >
            <List
              size="small"
              dataSource={ledger.slice(0, 6)}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Tag color={item.borrowStatus === '在库' ? 'success' : 'warning'} style={{ borderRadius: 4 }}>
                      {item.borrowStatus}
                    </Tag>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        style={{ backgroundColor: themeColors.primary, borderRadius: 8 }}
                        icon={<FileTextOutlined />}
                      />
                    }
                    title={
                      <Text ellipsis style={{ maxWidth: 200, fontSize: 13 }}>
                        {item.title}
                      </Text>
                    }
                    description={
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {item.code}
                        </Text>
                        <Tag style={{ borderRadius: 4, fontSize: 11 }}>{item.cat1}</Tag>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {dayjs(item.submitTime).format('M月D日')}
                        </Text>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;

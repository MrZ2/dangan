import React, { useMemo } from 'react';
import { Badge, Popover, List, Typography, Tag, Empty } from 'antd';
import {
  BellOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  AuditOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useApprovalStore } from '@/store/useApprovalStore';
import dayjs from 'dayjs';

const { Text } = Typography;

interface NotificationItem {
  key: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  type: 'warning' | 'error' | 'info';
  route: string;
}

const NotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const { preArchive = [], borrowApply = [] } = useArchiveStore();
  const { instances = [] } = useApprovalStore();

  const notifications = useMemo<NotificationItem[]>(() => {
    const items: NotificationItem[] = [];

    // Pending approvals
    const pendingApprovals = instances.filter((i) => i.status === 'pending');
    if (pendingApprovals.length > 0) {
      pendingApprovals.slice(0, 3).forEach((inst) => {
        items.push({
          key: `ap-${inst.id}`,
          icon: <AuditOutlined style={{ color: '#fa8c16' }} />,
          title: `\u5f85\u5ba1\u6279\uff1a${inst.archiveTitle || inst.flowName}`,
          desc: `${inst.applicant} \u7533\u8bf7 | ${inst.applyDate}`,
          type: 'warning',
          route: '/approval/pending',
        });
      });
    }

    // Pending borrow approvals
    const pendingBorrows = borrowApply.filter((b) => b.flowStatus === '\u5ba1\u6279\u4e2d');
    if (pendingBorrows.length > 0) {
      pendingBorrows.slice(0, 3).forEach((b) => {
        items.push({
          key: `bb-${b.sn}`,
          icon: <FileTextOutlined style={{ color: '#1677ff' }} />,
          title: `\u501f\u9605\u5f85\u5ba1\u6279\uff1a${b.title}`,
          desc: `${b.borrower} \u7533\u8bf7 | ${b.applyDate}`,
          type: 'info',
          route: '/borrowing/pending',
        });
      });
    }

    // Overdue returns
    const today = dayjs();
    const overdue = borrowApply.filter((b) => {
      if (b.flowStatus !== '\u5df2\u5b8c\u6210' || !b.returnDate) return false;
      return dayjs(b.returnDate).isBefore(today) && b.returnStatus !== 'returned';
    });
    if (overdue.length > 0) {
      overdue.slice(0, 3).forEach((b) => {
        const days = dayjs().diff(dayjs(b.returnDate), 'day');
        items.push({
          key: `od-${b.sn}`,
          icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
          title: `\u903e\u671f\u672a\u8fd8\uff1a${b.title}`,
          desc: `\u5e94\u8fd8\u65e5\u671f ${b.returnDate}\uff0c\u5df2\u903e\u671f ${days} \u5929`,
          type: 'error',
          route: '/borrowing/return',
        });
      });
    }

    // Pending pre-archive
    const pendingPre = preArchive.filter((p) => p.status === 'pending');
    if (pendingPre.length > 0) {
      items.push({
        key: 'pre-summary',
        icon: <ClockCircleOutlined style={{ color: '#722ed1' }} />,
        title: `${pendingPre.length} \u4efd\u9884\u5f52\u6863\u6587\u4ef6\u5f85\u5904\u7406`,
        desc: '\u8bf7\u53ca\u65f6\u5efa\u6863\u5f52\u6863',
        type: 'warning',
        route: '/receiving/pre',
      });
    }

    return items;
  }, [instances, borrowApply, preArchive]);

  const count = notifications.length;

  const handleClick = (item: NotificationItem) => {
    navigate(item.route);
  };

  const content = (
    <div style={{ width: 360, maxHeight: 400 }}>
      {notifications.length === 0 ? (
        <Empty description={'\u6682\u65e0\u5f85\u5904\u7406\u4e8b\u9879'} style={{ padding: 24 }} />
      ) : (
        <List
          size="small"
          dataSource={notifications.slice(0, 8)}
          renderItem={(item) => (
            <List.Item
              style={{ cursor: 'pointer', padding: '10px 12px' }}
              onClick={() => handleClick(item)}
            >
              <List.Item.Meta
                avatar={<span style={{ fontSize: 16 }}>{item.icon}</span>}
                title={<Text ellipsis style={{ maxWidth: 240, fontSize: 13 }}>{item.title}</Text>}
                description={<Text type="secondary" style={{ fontSize: 12 }}>{item.desc}</Text>}
              />
              <Tag
                color={item.type === 'error' ? 'red' : item.type === 'warning' ? 'orange' : 'blue'}
                style={{ borderRadius: 4, fontSize: 11 }}
              >
                {item.type === 'error' ? '\u7d27\u6025' : item.type === 'warning' ? '\u5f85\u529e' : '\u63d0\u9192'}
              </Tag>
            </List.Item>
          )}
        />
      )}
    </div>
  );

  return (
    <Popover
      content={content}
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{'\u901a\u77e5\u4e2d\u5fc3'}</span>
          <Text type="secondary" style={{ fontSize: 12, fontWeight: 'normal' }}>
            {count > 0 ? `${count} \u6761\u5f85\u529e` : ''}
          </Text>
        </div>
      }
      trigger="click"
      placement="bottomRight"
    >
      <Badge count={count} size="small" offset={[-2, 2]}>
        <BellOutlined style={{ fontSize: 18, cursor: 'pointer', color: '#595959' }} />
      </Badge>
    </Popover>
  );
};

export default NotificationBell;

import React, { useMemo } from 'react';
import { Layout, Menu, Button, Breadcrumb, Avatar, Dropdown, theme, Typography } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  HomeOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  SwapOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import type { CurrentUser } from '@/store/useAppStore';
import { useConfigStore } from '@/store/useConfigStore';
import { MENUS, getBreadcrumb } from '@/utils/menu';
import NotificationBell from '@/components/NotificationBell';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

/** Available users for quick switch (simulated) */
const QUICK_USERS: CurrentUser[] = [
  { username: 'admin', realName: '\u7ba1\u7406\u5458', role: '\u7cfb\u7edf\u7ba1\u7406\u5458', roleCode: 'ROLE_ADMIN', permissions: ['*'] },
  { username: 'zhangli', realName: '\u5f20\u7acb', role: '\u6863\u6848\u7ba1\u7406\u5458', roleCode: 'ROLE_ARCH_MGR', permissions: [] },
  { username: 'wangqiang', realName: '\u738b\u5f3a', role: '\u90e8\u95e8\u7ba1\u7406\u5458', roleCode: 'ROLE_DEPT_MGR', permissions: [] },
  { username: 'lifang', realName: '\u674e\u82b3', role: '\u666e\u901a\u7528\u6237', roleCode: 'ROLE_USER', permissions: [] },
];

function getSelectedKeys(pathname: string): { main: string; sub: string } {
  const parts = pathname.split('/').filter(Boolean);
  const main = parts[0] || 'dashboard';
  const sub = parts.length > 1 ? parts.join('-') : '';
  const pathToMain: Record<string, string> = {
    'dashboard': 'dashboard',
    'approval': 'approval',
    'fourtest': 'fourtest',
    'archives': 'archives',
    'receiving': 'archives',
    'warehouse': 'warehouse',
    'borrowing': 'borrowing',
    'config': 'config',
    'permission': 'permission',
    'logs': 'logs',
  };
  const pathToSub: Record<string, string> = {
    'archives-ledger': 'archives-ledger',
    'archives-upload': 'archives-upload',
    'archives-pre': 'archives-pre',
    'archives-create': 'archives-create',
    'archives-group': 'archives-group',
    'warehouse-storage': 'warehouse-storage',
    'warehouse-box': 'warehouse-box',
    'warehouse-inbound': 'warehouse-inbound',
    'warehouse-outbound': 'warehouse-outbound',
    'warehouse-shelving': 'warehouse-shelving',
    'warehouse-unshelving': 'warehouse-unshelving',
    'warehouse-compact': 'warehouse-compact',
    'warehouse-temp': 'warehouse-temp',
    'warehouse-access': 'warehouse-access',
    'borrowing-apply': 'borrowing-apply',
    'borrowing-return': 'borrowing-return',
    'approval-flow': 'approval-flow',
    'approval-records': 'approval-records',
    'approval-pending': 'approval-pending',
    'config-fonds': 'config-fonds',
    'config-sec': 'config-sec',
    'config-cat': 'config-cat',
    'config-role': 'config-role',
    'permission-company': 'permission-company',
    'permission-dept': 'permission-dept',
    'permission-user': 'permission-user',
    'permission-role': 'permission-role',
  };
  const m = pathToMain[main] || 'dashboard';
  const s = pathToSub[sub] || '';
  return { main: m, sub: s };
}

/** Check if user has permission for a menu key */
function hasPermission(permissions: string[], key: string): boolean {
  if (permissions.includes('*')) return true;
  return permissions.includes(key);
}

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { collapsed, openKeys, toggleCollapsed, currentUser, switchUser } = useAppStore();
  const { token } = theme.useToken();
  const configStore = useConfigStore();

  // Resolve permissions from role config if not wildcard
  const resolvedPermissions = useMemo(() => {
    if (currentUser.permissions.includes('*')) return ['*'];
    const role = configStore.roles.find(r => r.code === currentUser.roleCode);
    if (role?.permissions) return role.permissions;
    return currentUser.permissions;
  }, [currentUser, configStore.roles]);

  const { main, sub } = getSelectedKeys(location.hash.replace('#', '') || '/dashboard');
  const crumbs = getBreadcrumb(main, sub);

  React.useEffect(() => {
    if (sub) {
      const parentKey = sub.split('-')[0];
      if (!openKeys.includes(parentKey)) {
        useAppStore.setState({ openKeys: [...openKeys, parentKey] });
      }
    }
  }, [sub, location.hash]);

  // Build menu items filtered by permissions
  const menuItems = useMemo(() => {
    return MENUS
      .filter((menu) => {
        if (menu.s.length > 0) {
          return hasPermission(resolvedPermissions, menu.k) ||
            menu.s.some((s) => hasPermission(resolvedPermissions, s.k));
        }
        return hasPermission(resolvedPermissions, menu.k);
      })
      .map((menu) => {
        if (menu.s.length > 0) {
          const filteredChildren = menu.s.filter((subItem) =>
            hasPermission(resolvedPermissions, menu.k) || hasPermission(resolvedPermissions, subItem.k)
          );
          return {
            key: menu.k,
            icon: <span style={{ fontSize: 15 }}>{menu.icon}</span>,
            label: menu.l,
            children: filteredChildren.map((subItem) => ({
              key: subItem.k,
              icon: <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', opacity: 0.5, display: 'inline-block' }} />,
              label: subItem.l,
            })),
          };
        }
        return {
          key: menu.k,
          icon: <span style={{ fontSize: 15 }}>{menu.icon}</span>,
          label: menu.l,
        };
      });
  }, [resolvedPermissions]);

  const handleMenuClick: any = (info: { key: string; keyPath: string[] }) => {
    const { key } = info;
    const foundMenu = MENUS.find((m) => m.k === key);
    if (foundMenu && foundMenu.s.length > 0) {
      return;
    }
    for (const menu of MENUS) {
      const subItem = menu.s.find((s) => s.k === key);
      if (subItem) {
        const mainPath = menu.k;
        const subPath = key.replace(menu.k + '-', '');
        navigate(`/${mainPath}/${subPath}`);
        return;
      }
    }
    navigate(`/${key}`);
  };

  const selectedKeys: string[] = [];
  if (sub) {
    selectedKeys.push(sub);
  } else if (main) {
    selectedKeys.push(main);
  }

  // User dropdown menu
  const userMenuItems = useMemo(() => {
    const items: any[] = [
      {
        key: 'info',
        disabled: true,
        label: (
          <div>
            <Text strong>{currentUser.realName}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>{currentUser.role}</Text>
          </div>
        ),
      },
      { type: 'divider' },
      {
        key: 'switch-label',
        disabled: true,
        label: <Text type="secondary" style={{ fontSize: 12 }}>{'\u5207\u6362\u7528\u6237'}</Text>,
      },
    ];

    QUICK_USERS.forEach((user) => {
      items.push({
        key: `user-${user.username}`,
        icon: <SwapOutlined />,
        label: (
          <span>
            {user.realName}
            <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>{user.role}</Text>
          </span>
        ),
        disabled: user.username === currentUser.username,
      });
    });

    items.push({ type: 'divider' });
    items.push({
      key: 'reset-data',
      icon: <ReloadOutlined />,
      label: '重置演示数据',
    });
    items.push({
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '\u9000\u51fa\u767b\u5f55',
      danger: true,
    });

    return items;
  }, [currentUser]);

  const handleUserMenuClick = (info: { key: string }) => {
    if (info.key.startsWith('user-')) {
      const username = info.key.replace('user-', '');
      const user = QUICK_USERS.find(u => u.username === username);
      if (user) {
        switchUser(user);
        navigate('/dashboard');
      }
    } else if (info.key === 'reset-data') {
      localStorage.clear();
      window.location.reload();
    } else if (info.key === 'logout') {
      switchUser(QUICK_USERS[0]);
      navigate('/dashboard');
    }
  };

  return (
    <Layout style={{ height: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={toggleCollapsed}
        trigger={null}
        width={260}
        style={{
          background: token.colorBgContainer,
          borderRight: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: collapsed ? '0' : '0 24px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              background: token.colorPrimary,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            {'\ud83d\udcc1'}
          </div>
          {!collapsed && (
            <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: 1, whiteSpace: 'nowrap' }}>
              {'\u6863\u6848\u7ba1\u7406\u7cfb\u7edf'}
            </span>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={selectedKeys}
          openKeys={collapsed ? [] : openKeys}
          onOpenChange={(keys) => useAppStore.setState({ openKeys: keys })}
          onClick={handleMenuClick}
          items={menuItems}
          style={{ borderRight: 0, flex: 1, overflow: 'auto' }}
        />
        </div>
      </Sider>
      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            height: 56,
            lineHeight: '56px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleCollapsed}
              style={{ fontSize: 16, width: 36, height: 36 }}
            />
            <Breadcrumb
              items={[
                { title: <><HomeOutlined /> {'\u9996\u9875'}</> },
                ...crumbs.map((c) => ({ title: c })),
              ]}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <NotificationBell />
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
              trigger={['click']}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '4px 8px', borderRadius: 8 }}>
                <Avatar
                  style={{ backgroundColor: token.colorPrimary }}
                  size="small"
                  icon={<UserOutlined />}
                >
                  {currentUser.realName.charAt(0)}
                </Avatar>
                <span style={{ fontSize: 14 }}>{currentUser.realName}</span>
                <SettingOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            padding: 24,
            background: token.colorBgLayout,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;

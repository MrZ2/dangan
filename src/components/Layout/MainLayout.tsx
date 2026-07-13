import React from 'react';
import { Layout, Menu, Button, Breadcrumb, Avatar, theme } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { MENUS, getBreadcrumb } from '@/utils/menu';

const { Header, Sider, Content } = Layout;

function getSelectedKeys(pathname: string): { main: string; sub: string } {
  // pathname: /dashboard or /archives/ledger etc.
  const parts = pathname.split('/').filter(Boolean);
  const main = parts[0] || 'dashboard';
  const sub = parts.length > 1 ? parts.join('-') : '';
  // Map path back to menu keys
  const pathToMain: Record<string, string> = {
    'dashboard': 'dashboard',
    'approval': 'approval',
    'fourtest': 'fourtest',
    'archives': 'archives',
    'receiving': 'receiving',
    'warehouse': 'warehouse',
    'borrowing': 'borrowing',
    'config': 'config',
    'permission': 'permission',
    'logs': 'logs',
  };
  const pathToSub: Record<string, string> = {
    'archives-ledger': 'archives-ledger',
    'archives-upload': 'archives-upload',
    'receiving-pre': 'receiving-pre',
    'receiving-create': 'receiving-create',
    'receiving-group': 'receiving-group',
    'warehouse-storage': 'warehouse-storage',
    'warehouse-box': 'warehouse-box',
    'warehouse-inbound': 'warehouse-inbound',
    'warehouse-outbound': 'warehouse-outbound',
    'warehouse-shelving': 'warehouse-shelving',
    'warehouse-unshelving': 'warehouse-unshelving',
    'warehouse-compact': 'warehouse-compact',
    'warehouse-temp': 'warehouse-temp',
    'warehouse-access': 'warehouse-access',
    'borrowing-pending': 'borrowing-pending',
    'borrowing-apply': 'borrowing-apply',
    'borrowing-return': 'borrowing-return',
    'approval-flow': 'approval-flow',
    'approval-records': 'approval-records',
    'approval-pending': 'approval-pending',
    'config-fonds': 'config-fonds',
    'config-sec': 'config-sec',
    'config-cat': 'config-cat',
    'permission-company': 'permission-company',
    'permission-dept': 'permission-dept',
    'permission-user': 'permission-user',
    'permission-role': 'permission-role',
  };
  const m = pathToMain[main] || 'dashboard';
  const s = pathToSub[sub] || '';
  return { main: m, sub: s };
}

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { collapsed, openKeys, toggleCollapsed } = useAppStore();
  const { token } = theme.useToken();

  const { main, sub } = getSelectedKeys(location.hash.replace('#', '') || '/dashboard');
  const crumbs = getBreadcrumb(main, sub);

  // Auto-open parent menu when a sub-item is selected
  React.useEffect(() => {
    if (sub) {
      const parentKey = sub.split('-')[0]; // "archives-ledger" → "archives"
      if (!openKeys.includes(parentKey)) {
        useAppStore.setState({ openKeys: [...openKeys, parentKey] });
      }
    }
  }, [sub, location.hash]);

  // Build menu items
  const menuItems = MENUS.map((menu) => {
    if (menu.s.length > 0) {
      return {
        key: menu.k,
        icon: <span style={{ fontSize: 15 }}>{menu.icon}</span>,
        label: menu.l,
        children: menu.s.map((subItem) => ({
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

  const handleMenuClick: any = (info: { key: string; keyPath: string[] }) => {
    const { key } = info;

    // Top-level menu with children: let onOpenChange handle expand/collapse, do nothing here
    const foundMenu = MENUS.find((m) => m.k === key);
    if (foundMenu && foundMenu.s.length > 0) {
      return;
    }

    // Check if it's a sub-menu item
    for (const menu of MENUS) {
      const subItem = menu.s.find((s) => s.k === key);
      if (subItem) {
        const mainPath = menu.k;
        const subPath = key.replace(menu.k + '-', '');
        navigate(`/${mainPath}/${subPath}`);
        return;
      }
    }

    // Top-level without children: navigate directly
    navigate(`/${key}`);
  };

  // Determine selected keys
  const selectedKeys: string[] = [];
  if (sub) {
    selectedKeys.push(sub);
  } else if (main) {
    selectedKeys.push(main);
  }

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
            📁
          </div>
          {!collapsed && (
            <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: 1, whiteSpace: 'nowrap' }}>
              档案管理系统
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
                { title: <><HomeOutlined /> 首页</> },
                ...crumbs.map((c) => ({ title: c })),
              ]}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <Avatar
              style={{ backgroundColor: token.colorPrimary, cursor: 'pointer' }}
              size="small"
            >
              管
            </Avatar>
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

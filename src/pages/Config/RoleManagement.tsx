import React, { useState, useMemo } from 'react';
import {
  Table, Button, Space, Drawer, Form, Input, Switch,
  message, Popconfirm, Tree,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { DataNode } from 'antd/es/tree';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useConfigStore } from '@/store/useConfigStore';
import { MENUS } from '@/utils/menu';
import type { Role } from '@/types/config';

function buildMenuTree(): DataNode[] {
  return MENUS.map((menu) => ({
    title: menu.l,
    key: menu.k,
    children: menu.s.length > 0
      ? menu.s.map((sub) => ({ title: sub.l, key: sub.k }))
      : undefined,
  }));
}

function getAllKeys(nodes: DataNode[]): string[] {
  const keys: string[] = [];
  const walk = (list: DataNode[]) => {
    list.forEach((n) => {
      keys.push(n.key as string);
      if (n.children) walk(n.children);
    });
  };
  walk(nodes);
  return keys;
}

const RoleManagement: React.FC = () => {
  const store = useConfigStore();
  const { roles, addRole, updateRole, deleteRole } = store;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Role | null>(null);
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [form] = Form.useForm();

  const menuTree = useMemo(() => buildMenuTree(), []);
  const allKeys = useMemo(() => getAllKeys(menuTree), [menuTree]);

  const columns: ColumnsType<Role> = [
    { title: '角色名称', dataIndex: 'name', width: 150 },
    { title: '描述', dataIndex: 'desc', width: 250, ellipsis: true },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (v: string, record: Role) => (
        <Switch
          checked={v === '启用'}
          onChange={(checked) => {
            updateRole(record.sn, { status: checked ? '启用' : '停用' });
            message.success(checked ? '已启用' : '已停用');
          }}
          checkedChildren="启用" unCheckedChildren="停用"
        />
      ),
    },
    { title: '提交时间', dataIndex: 'submitTime', width: 150 },
    {
      title: '操作', key: 'actions', width: 140, fixed: 'right' as const,
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => {
              setEditingItem(record);
              form.setFieldsValue(record);
              setCheckedKeys(record.permissions || []);
              setDrawerOpen(true);
            }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteRole(record.sn); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      if (editingItem) {
        updateRole(editingItem.sn, { ...values, permissions: checkedKeys });
        message.success('更新成功');
      } else {
        const sn = `JS-2025-${String(roles.length + 1).padStart(3, '0')}`;
        addRole({ ...values, sn, code: `ROLE_${values.name}`, permissions: checkedKeys, submitter: '管理员', submitTime: new Date().toLocaleString('zh-CN'), updateTime: new Date().toLocaleString('zh-CN') } as Role);
        message.success('添加成功');
      }
      setDrawerOpen(false); form.resetFields(); setEditingItem(null); setCheckedKeys([]);
    });
  };

  return (
    <div>
      <h2 className="page-title">角色管理</h2>
      <div className="toolbar">
        <Button type="primary" icon={<PlusOutlined />}
          onClick={() => { setEditingItem(null); form.resetFields(); setCheckedKeys([]); setDrawerOpen(true); }}>
          新建角色
        </Button>
      </div>

      <Table columns={columns} dataSource={roles} rowKey="sn" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer
        title={editingItem ? '编辑角色' : '新建角色'}
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); setCheckedKeys([]); }}
        width={550}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="角色名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="desc" label="描述"><Input.TextArea rows={2} /></Form.Item>
        </Form>

        <div style={{ marginTop: 8 }}>
          <div style={{ fontWeight: 500, marginBottom: 8, fontSize: 14 }}>菜单权限</div>
          <Space style={{ marginBottom: 8 }}>
            <Button size="small" onClick={() => setCheckedKeys(allKeys)}>全选</Button>
            <Button size="small" onClick={() => setCheckedKeys([])}>清空</Button>
          </Space>
          <Tree
            checkable
            checkedKeys={checkedKeys}
            onCheck={(keys) => setCheckedKeys(keys as string[])}
            treeData={menuTree}
            defaultExpandAll
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); setCheckedKeys([]); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>
    </div>
  );
};

export default RoleManagement;

import React, { useState, useMemo } from 'react';
import { Table, Button, Tag, Space, Drawer, Form, Input, InputNumber, Select, Switch, Descriptions, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, PlusSquareOutlined } from '@ant-design/icons';
import { useConfigStore } from '@/store/useConfigStore';
import type { Fonds, SecLevel, Category } from '@/types/config';

const { Option } = Select;

type ConfigType = 'fonds' | 'sec' | 'cat';

interface Props {
  type: ConfigType;
  title: string;
}

// Build tree from flat categories
function buildTree(items: Category[]): Category[] {
  const map = new Map<string, Category>();
  const roots: Category[] = [];
  items.forEach(item => map.set(item.name, { ...item }));
  items.forEach(item => {
    const node = map.get(item.name)!;
    if (item.parent && map.has(item.parent)) {
      const parent = map.get(item.parent)!;
      if (!parent.children) parent.children = [];
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

const ConfigList: React.FC<Props> = ({ type, title }) => {
  const store = useConfigStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<any>(null);
  const [form] = Form.useForm();
  const [parentCategory, setParentCategory] = useState<string>('');

  const treeData = useMemo(() => {
    if (type === 'cat') return buildTree(store.categories as Category[]);
    return null;
  }, [type, store.categories]);

  const getConfig = () => {
    switch (type) {
      case 'fonds':
        return {
          data: store.fonds,
          columns: [
            { title: '流水号', dataIndex: 'sn', width: 130 },
            { title: '全宗编号', dataIndex: 'code', width: 100 },
            { title: '全宗名称', dataIndex: 'name', width: 160, ellipsis: true },
            { title: '描述', dataIndex: 'desc', width: 200, ellipsis: true },
            { title: '状态', dataIndex: 'status', width: 80, render: (v: string) => <Tag color={v === '启用' ? 'green' : 'red'}>{v}</Tag> },
            { title: '提交人', dataIndex: 'submitter', width: 80 },
            { title: '提交时间', dataIndex: 'submitTime', width: 150 },
          ] as ColumnsType<any>,
          addFn: store.addFonds, updateFn: store.updateFonds, deleteFn: store.deleteFonds,
          fields: [
            { name: 'name', label: '全宗名称', required: true, type: 'text' },
            { name: 'code', label: '全宗编号', type: 'text' },
            { name: 'desc', label: '描述', type: 'textarea' },
            { name: 'status', label: '状态', type: 'select', options: ['启用', '停用'] },
          ],
        };
      case 'sec':
        return {
          data: store.secLevels,
          columns: [
            { title: '流水号', dataIndex: 'sn', width: 130 },
            { title: '密级名称', dataIndex: 'name', width: 120 },
            { title: '描述', dataIndex: 'desc', width: 250, ellipsis: true },
            { title: '提交人', dataIndex: 'submitter', width: 80 },
            { title: '提交时间', dataIndex: 'submitTime', width: 150 },
          ] as ColumnsType<any>,
          addFn: store.addSecLevel, updateFn: store.updateSecLevel, deleteFn: store.deleteSecLevel,
          fields: [
            { name: 'name', label: '密级名称', required: true, type: 'text' },
            { name: 'desc', label: '描述', type: 'textarea' },
          ],
        };
      case 'cat':
        return {
          data: treeData || [],
          isTree: true,
          columns: [
            { title: '类目名称', dataIndex: 'name', width: 160 },
            { title: '层级', dataIndex: 'level', width: 60, align: 'center' as const,
              render: (v: number) => <Tag color={v === 1 ? 'blue' : 'green'}>{v}级</Tag> },
            { title: '状态', dataIndex: 'status', width: 90,
              render: (v: string, record: Category) => (
                <Switch
                  checked={v === '启用'}
                  onChange={(checked) => {
                    store.updateCategory(record.sn, { status: checked ? '启用' : '停用' });
                    message.success(checked ? '已启用' : '已停用');
                  }}
                  checkedChildren="启用"
                  unCheckedChildren="停用"
                />
              ) },
            { title: '提交人', dataIndex: 'submitter', width: 80 },
            { title: '提交时间', dataIndex: 'submitTime', width: 150 },
          ] as ColumnsType<any>,
          addFn: store.addCategory, updateFn: store.updateCategory, deleteFn: store.deleteCategory,
          fields: [
            { name: 'name', label: '类目名称', required: true, type: 'text' },
          ],
        };
    }
  };

  const config = getConfig()!;

  const isTree = (config as any).isTree;
  const topLevelCategories = type === 'cat'
    ? (store.categories as Category[]).filter(c => c.level === 1)
    : [];

  const columnsWithActions: ColumnsType<any> = [
    ...config.columns,
    {
      title: '操作', key: 'actions', width: type === 'cat' ? 220 : 180, fixed: 'right' as const,
      render: (_, record) => (
        <Space size="small">
          {type === 'cat' && (
            <Button type="link" size="small" icon={<EyeOutlined />}
              onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          )}
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingItemId(record.sn); form.setFieldsValue(record); setParentCategory(record.parent || ''); setDrawerOpen(true); }}>编辑</Button>
          {type === 'cat' && record.level === 1 && (
            <Button type="link" size="small" icon={<PlusSquareOutlined />} style={{ color: '#52c41a' }}
              onClick={() => {
                setEditingItemId(null);
                setParentCategory(record.name);
                form.resetFields();
                form.setFieldsValue({ parent: record.name, level: 2, status: '启用' });
                setDrawerOpen(true);
              }}>添加子级</Button>
          )}
          <Popconfirm title="确定删除?" onConfirm={() => { config.deleteFn(record.sn); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      if (editingItemId) {
        config.updateFn(editingItemId, values);
        message.success('更新成功');
      } else {
        const prefix = type === 'fonds' ? 'QZ' : type === 'sec' ? 'MJ' : 'LM';
        const sn = `${prefix}-2025-${String(config.data.length + 1).padStart(3, '0')}`;
        const item: any = {
          ...values,
          sn,
          submitter: '管理员',
          submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
        };
        if (type === 'cat') {
          item.parent = parentCategory || '';
          item.level = parentCategory ? 2 : 1;
          item.code = `CAT-${String(store.categories.length + 1).padStart(3, '0')}`;
          item.sort = 1;
          item.status = '启用';
        }
        config.addFn(item);
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingItemId(null);
      setParentCategory('');
    });
  };

  const openNewForm = () => {
    setEditingItemId(null);
    setParentCategory('');
    form.resetFields();
    setDrawerOpen(true);
  };

  return (
    <div>
      <h2 className="page-title">{title}</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />} onClick={openNewForm}>
            新建{type === 'cat' ? '一级类目' : ''}
          </Button>
        </div>
      </div>

      <Table
        columns={columnsWithActions}
        dataSource={config.data}
        rowKey="sn"
        scroll={{ x: 'max-content' }}
        pagination={isTree ? false : { pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
        size="middle"
        defaultExpandAllRows={isTree}
      />

      <Drawer
        title={editingItemId ? '编辑类目' : (parentCategory ? `添加「${parentCategory}」的子级` : '新建一级类目')}
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItemId(null); setParentCategory(''); }}
        width={500}
      >
        <Form form={form} layout="vertical">
          {type === 'cat' && editingItemId && (
            <Form.Item label="上级类目">
              <Input value={parentCategory || '无（一级类目）'} disabled />
            </Form.Item>
          )}
          {type === 'cat' && !editingItemId && parentCategory && (
            <div style={{ marginBottom: 16, padding: '8px 12px', background: '#f6ffed', borderRadius: 6, fontSize: 13 }}>
              上级类目：<strong>{parentCategory}</strong>
            </div>
          )}
          {config.fields.map((f: any) => (
            <Form.Item key={f.name} name={f.name} label={f.label} rules={f.required ? [{ required: true }] : []}>
              {f.type === 'textarea' ? <Input.TextArea rows={2} /> :
               f.type === 'number' ? <InputNumber style={{ width: '100%' }} /> :
               f.type === 'select' ? <Select>{(f as any).options?.map((o: string) => <Option key={o} value={o}>{o}</Option>)}</Select> :
               <Input />}
            </Form.Item>
          ))}
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItemId(null); setParentCategory(''); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="类目详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={500}>
        {detailItem && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="类目名称">{detailItem.name}</Descriptions.Item>
            <Descriptions.Item label="类目编号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="上级类目">{detailItem.parent || '无（一级类目）'}</Descriptions.Item>
            <Descriptions.Item label="层级">{detailItem.level} 级</Descriptions.Item>
            <Descriptions.Item label="排序">{detailItem.sort}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={detailItem.status === '启用' ? 'green' : 'red'}>{detailItem.status}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{detailItem.updateTime}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default ConfigList;

import React, { useState, useMemo } from 'react';
import { Table, Button, Space, Drawer, Form, Input, InputNumber, Descriptions, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { Warehouse } from '@/types/warehouse';

const WarehouseStorage: React.FC = () => {
  const store = useWarehouseStore();
  const { warehouses, addWarehouse, updateWarehouse, deleteWarehouse } = store;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailItem, setDetailItem] = useState<Warehouse | null>(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    if (!searchText) return warehouses;
    return warehouses.filter(w => w.name.includes(searchText) || w.code.includes(searchText) || w.sn.includes(searchText));
  }, [warehouses, searchText]);

  const columns: ColumnsType<Warehouse> = [
    { title: '流水号', dataIndex: 'sn', width: 130 },
    { title: '库房编号', dataIndex: 'code', width: 100 },
    { title: '库房名称', dataIndex: 'name', width: 160 },
    { title: '所属全宗', dataIndex: 'fonds', width: 120 },
    { title: '全宗号', dataIndex: 'fondsNo', width: 80 },
    { title: '所属公司', dataIndex: 'company', width: 160, ellipsis: true },
    { title: '面积(㎡)', dataIndex: 'area', width: 80, align: 'right' },
    { title: '地址', dataIndex: 'addr', width: 140 },
    { title: '提交人', dataIndex: 'submitter', width: 80 },
    { title: '提交时间', dataIndex: 'submitTime', width: 150 },
    {
      title: '操作', key: 'actions', width: 180, fixed: 'right',
      render: (_, record, index) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingIndex(index); form.setFieldsValue(record); setDrawerOpen(true); }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteWarehouse(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingIndex !== null) {
        updateWarehouse(editingIndex, values);
        message.success('更新成功');
      } else {
        const sn = `AK-2025-${String(store.nextWh).padStart(3, '0')}`;
        addWarehouse({ ...values, sn, submitter: '管理员', submitTime: new Date().toLocaleString('zh-CN'), updateTime: new Date().toLocaleString('zh-CN') });
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingIndex(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">案库管理</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingIndex(null); form.resetFields(); setDrawerOpen(true); }}>
            新建库房
          </Button>
        </div>
        <div className="toolbar-right">
          <Input.Search placeholder="搜索库房..." style={{ width: 200 }}
            value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
        </div>
      </div>

      <Table columns={columns} dataSource={filtered} rowKey="sn" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingIndex !== null ? '编辑库房' : '新建库房'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }} width={600}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="name" label="库房名称" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="code" label="库房编号"><Input /></Form.Item>
            <Form.Item name="fonds" label="所属全宗"><Input /></Form.Item>
            <Form.Item name="fondsNo" label="全宗号"><Input /></Form.Item>
            <Form.Item name="company" label="所属公司"><Input /></Form.Item>
            <Form.Item name="area" label="面积(㎡)"><InputNumber style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="addr" label="地址"><Input /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="库房详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="流水号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="库房编号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="库房名称">{detailItem.name}</Descriptions.Item>
            <Descriptions.Item label="全宗号">{detailItem.fondsNo}</Descriptions.Item>
            <Descriptions.Item label="所属全宗">{detailItem.fonds}</Descriptions.Item>
            <Descriptions.Item label="所属公司">{detailItem.company}</Descriptions.Item>
            <Descriptions.Item label="面积">{detailItem.area} ㎡</Descriptions.Item>
            <Descriptions.Item label="地址">{detailItem.addr}</Descriptions.Item>
            <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{detailItem.updateTime}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default WarehouseStorage;

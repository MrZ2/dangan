import React, { useState } from 'react';
import { Table, Button, Space, Drawer, Form, Input, Select, Descriptions, message, Popconfirm, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { CompactShelf } from '@/types/warehouse';

const { Option } = Select;

const CompactShelfPage: React.FC = () => {
  const store = useWarehouseStore();
  const { compactShelves, warehouses, shelvingOrders, addCompactShelf, updateCompactShelf, deleteCompactShelf } = store;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailItem, setDetailItem] = useState<CompactShelf | null>(null);
  const [form] = Form.useForm();

  const columns: ColumnsType<CompactShelf> = [
    { title: '柜编号', dataIndex: 'code', width: 120 },
    { title: '所属案库', dataIndex: 'wh', width: 140 },
    { title: '所在面', dataIndex: 'face', width: 70 },
    { title: '层号', dataIndex: 'layer', width: 60 },
    { title: '栏位号', dataIndex: 'column', width: 70 },
    { title: '栏位名称', dataIndex: 'columnName', width: 120 },
    {
      title: '是否占用', dataIndex: 'occupied', width: 80,
      render: (v: string) => <Tag color={v === '是' ? 'red' : 'green'}>{v}</Tag>,
    },
    {
      title: '操作', key: 'actions', width: 180, fixed: 'right' as const,
      render: (_, record, index) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingIndex(index); form.setFieldsValue(record as any); setDrawerOpen(true); }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteCompactShelf(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      if (editingIndex !== null) {
        updateCompactShelf(editingIndex, values);
        message.success('更新成功');
      } else {
        addCompactShelf(values);
        message.success('添加成功');
      }
      setDrawerOpen(false); form.resetFields(); setEditingIndex(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">密集柜信息</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingIndex(null); form.resetFields(); setDrawerOpen(true); }}>
            新建密集柜
          </Button>
        </div>
      </div>

      <Table columns={columns} dataSource={compactShelves} rowKey="code" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingIndex !== null ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }} width={550}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="code" label="柜编号" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="wh" label="所属案库" rules={[{ required: true }]}>
              <Select placeholder="选择案库">
                {warehouses.map(w => <Option key={w.name} value={w.name}>{w.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="face" label="面选择">
              <Select placeholder="选择面">
                {['正面','背面','侧面'].map(v => <Option key={v} value={v}>{v}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="layer" label="层号"><Input placeholder="如：1层" /></Form.Item>
            <Form.Item name="column" label="栏位号"><Input placeholder="如：01栏" /></Form.Item>
            <Form.Item name="columnName" label="栏位名称"><Input placeholder="如：历史档案区" /></Form.Item>
            <Form.Item name="occupied" label="是否占用">
              <Select><Option value="是">是</Option><Option value="否">否</Option></Select>
            </Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="密集柜详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={650}>
        {detailItem && (
          <>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="柜编号">{detailItem.code}</Descriptions.Item>
              <Descriptions.Item label="所属案库">{detailItem.wh}</Descriptions.Item>
              <Descriptions.Item label="所在面">{detailItem.face || '-'}</Descriptions.Item>
              <Descriptions.Item label="层号">{detailItem.layer || '-'}</Descriptions.Item>
              <Descriptions.Item label="栏位号">{detailItem.column || '-'}</Descriptions.Item>
              <Descriptions.Item label="栏位名称">{detailItem.columnName || '-'}</Descriptions.Item>
              <Descriptions.Item label="是否占用">
                <Tag color={detailItem.occupied === '是' ? 'red' : 'green'}>{detailItem.occupied || '-'}</Tag>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ fontWeight: 500, marginBottom: 8 }}>该密集柜上的档案记录</div>
            <Table
              dataSource={shelvingOrders.filter(s => s.shelfCode === detailItem.code)}
              rowKey="code"
              size="small"
              pagination={false}
              locale={{ emptyText: '暂无档案记录' }}
              columns={[
                { title: '上架单号', dataIndex: 'code', width: 130 },
                { title: '档案盒编号', dataIndex: 'boxCode', width: 140 },
                { title: '盒号', dataIndex: 'boxInfo', width: 140 },
                { title: '操作人', dataIndex: 'operator', width: 80 },
                { title: '上架时间', dataIndex: 'time', width: 150 },
              ]}
            />
          </>
        )}
      </Drawer>
    </div>
  );
};

export default CompactShelfPage;

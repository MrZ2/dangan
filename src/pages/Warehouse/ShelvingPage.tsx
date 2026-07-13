import React, { useState } from 'react';
import { Table, Button, Space, Drawer, Form, Input, Select, Descriptions, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { ShelvingOrder } from '@/types/warehouse';

const { Option } = Select;

const ShelvingPage: React.FC = () => {
  const store = useWarehouseStore();
  const { shelvingOrders, archiveBoxes, compactShelves, addShelvingOrder, updateShelvingOrder, deleteShelvingOrder } = store;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailItem, setDetailItem] = useState<ShelvingOrder | null>(null);
  const [form] = Form.useForm();

  const handleBoxChange = (boxCode: string) => {
    const box = archiveBoxes.find(b => b.code === boxCode);
    if (box) {
      form.setFieldsValue({
        boxInfo: box.code, barcode: box.barcode, boxSpec: box.spec,
        packer: box.packer, packDate: box.packDate, inWH: box.inWH,
      });
    }
  };

  const handleShelfChange = (shelfCode: string) => {
    const shelf = compactShelves.find(s => s.code === shelfCode);
    if (shelf) {
      form.setFieldsValue({
        face: shelf.face, layer: shelf.layer, column: shelf.column,
        columnName: shelf.columnName, verified: '-', toLoc: shelf.columnName + '-' + shelf.layer,
      });
    }
  };

  const columns: ColumnsType<ShelvingOrder> = [
    { title: '上架单号', dataIndex: 'code', width: 130 },
    { title: '档案盒编号', dataIndex: 'boxCode', width: 140 },
    { title: '盒号', dataIndex: 'boxInfo', width: 140 },
    { title: '入库案库', dataIndex: 'inWH', width: 120 },
    { title: '库位', dataIndex: 'shelfCode', width: 100 },
    { title: '所在面', dataIndex: 'face', width: 70 },
    { title: '层号', dataIndex: 'layer', width: 60 },
    { title: '栏位号', dataIndex: 'column', width: 70 },
    { title: '操作人', dataIndex: 'operator', width: 80 },
    { title: '上架时间', dataIndex: 'time', width: 150 },
    {
      title: '操作', key: 'actions', width: 180, fixed: 'right' as const,
      render: (_, record, index) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingIndex(index); form.setFieldsValue(record as any); setDrawerOpen(true); }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteShelvingOrder(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      const vals = { ...values, time: values.time || new Date().toLocaleString('zh-CN') };
      if (editingIndex !== null) {
        updateShelvingOrder(editingIndex, vals);
        message.success('更新成功');
      } else {
        const code = `SJ-2025-${String(shelvingOrders.length + 1).padStart(4, '0')}`;
        addShelvingOrder({ ...vals, code });
        message.success('添加成功');
      }
      setDrawerOpen(false); form.resetFields(); setEditingIndex(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">上架单</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingIndex(null); form.resetFields(); setDrawerOpen(true); }}>
            新建上架单
          </Button>
        </div>
      </div>

      <Table columns={columns} dataSource={shelvingOrders} rowKey="code" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingIndex !== null ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }} width={650}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="boxCode" label="选择档案盒" rules={[{ required: true }]}>
              <Select placeholder="选择档案盒" onChange={handleBoxChange} showSearch>
                {archiveBoxes.map(b => <Option key={b.code} value={b.code}>{b.code}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="shelfCode" label="选择库位" rules={[{ required: true }]}>
              <Select placeholder="选择密集柜" onChange={handleShelfChange}>
                {compactShelves.map(s => <Option key={s.code} value={s.code}>{s.code} - {s.columnName}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="boxInfo" label="盒号"><Input disabled /></Form.Item>
            <Form.Item name="barcode" label="条形码"><Input disabled /></Form.Item>
            <Form.Item name="boxSpec" label="盒规格"><Input disabled /></Form.Item>
            <Form.Item name="packer" label="装盒人"><Input disabled /></Form.Item>
            <Form.Item name="packDate" label="装盒日期"><Input disabled /></Form.Item>
            <Form.Item name="inWH" label="入库案库"><Input disabled /></Form.Item>
            <Form.Item name="face" label="所在面"><Input disabled /></Form.Item>
            <Form.Item name="layer" label="层号"><Input disabled /></Form.Item>
            <Form.Item name="column" label="栏位号"><Input disabled /></Form.Item>
            <Form.Item name="columnName" label="栏位名称"><Input disabled /></Form.Item>
            <Form.Item name="verified" label="已上架校验"><Input disabled /></Form.Item>
            <Form.Item name="fromLoc" label="原位置"><Input /></Form.Item>
            <Form.Item name="toLoc" label="目标位置"><Input disabled /></Form.Item>
            <Form.Item name="operator" label="操作人"><Input /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="上架单详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="上架单号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="档案盒编号">{detailItem.boxCode}</Descriptions.Item>
            <Descriptions.Item label="盒号">{detailItem.boxInfo || '-'}</Descriptions.Item>
            <Descriptions.Item label="条形码">{detailItem.barcode || '-'}</Descriptions.Item>
            <Descriptions.Item label="盒规格">{detailItem.boxSpec || '-'}</Descriptions.Item>
            <Descriptions.Item label="装盒人">{detailItem.packer || '-'}</Descriptions.Item>
            <Descriptions.Item label="装盒日期">{detailItem.packDate || '-'}</Descriptions.Item>
            <Descriptions.Item label="入库案库">{detailItem.inWH || '-'}</Descriptions.Item>
            <Descriptions.Item label="库位编号">{detailItem.shelfCode || '-'}</Descriptions.Item>
            <Descriptions.Item label="所在面">{detailItem.face || '-'}</Descriptions.Item>
            <Descriptions.Item label="层号">{detailItem.layer || '-'}</Descriptions.Item>
            <Descriptions.Item label="栏位号">{detailItem.column || '-'}</Descriptions.Item>
            <Descriptions.Item label="栏位名称">{detailItem.columnName || '-'}</Descriptions.Item>
            <Descriptions.Item label="已上架校验">{detailItem.verified || '-'}</Descriptions.Item>
            <Descriptions.Item label="原位置">{detailItem.fromLoc || '-'}</Descriptions.Item>
            <Descriptions.Item label="目标位置">{detailItem.toLoc || '-'}</Descriptions.Item>
            <Descriptions.Item label="操作人">{detailItem.operator || '-'}</Descriptions.Item>
            <Descriptions.Item label="上架时间">{detailItem.time || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default ShelvingPage;

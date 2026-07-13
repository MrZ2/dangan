import React, { useState } from 'react';
import { Table, Button, Space, Drawer, Form, Input, Select, DatePicker, Descriptions, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { UnshelvingOrder } from '@/types/warehouse';

const { Option } = Select;
const employees = ['张立','李芳','王强','赵刚','孙丽','周明','陈敏'];

const UnshelvingPage: React.FC = () => {
  const store = useWarehouseStore();
  const { unshelvingOrders, archiveBoxes, addUnshelvingOrder, updateUnshelvingOrder, deleteUnshelvingOrder } = store;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailItem, setDetailItem] = useState<UnshelvingOrder | null>(null);
  const [form] = Form.useForm();

  const handleBoxChange = (boxCode: string) => {
    const box = archiveBoxes.find(b => b.code === boxCode);
    if (box) {
      form.setFieldsValue({
        barcode: box.barcode, scanCode: box.barcode, boxNo: box.code,
        boxSpec: box.spec, fondsName: box.fondsName, packer: box.packer,
        packDate: box.packDate,
      });
    }
  };

  const columns: ColumnsType<UnshelvingOrder> = [
    { title: '下架单号', dataIndex: 'code', width: 130 },
    { title: '档案盒编号', dataIndex: 'boxCode', width: 140 },
    { title: '盒号', dataIndex: 'boxNo', width: 140 },
    { title: '全宗名称', dataIndex: 'fondsName', width: 100 },
    { title: '下架人', dataIndex: 'operator', width: 80 },
    { title: '下架时间', dataIndex: 'time', width: 150 },
    { title: '下架说明', dataIndex: 'reason', width: 160, ellipsis: true },
    {
      title: '操作', key: 'actions', width: 180, fixed: 'right' as const,
      render: (_, record, index) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => {
              setEditingIndex(index);
              const vals: any = { ...record };
              if (vals.time) vals.time = dayjs(vals.time);
              form.setFieldsValue(vals);
              setDrawerOpen(true);
            }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteUnshelvingOrder(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      const vals = { ...values };
      if (vals.time) vals.time = dayjs(vals.time).format('YYYY-MM-DD HH:mm');
      if (editingIndex !== null) {
        updateUnshelvingOrder(editingIndex, vals);
        message.success('更新成功');
      } else {
        const code = `XJ-2025-${String(unshelvingOrders.length + 1).padStart(4, '0')}`;
        addUnshelvingOrder({ ...vals, code });
        message.success('添加成功');
      }
      setDrawerOpen(false); form.resetFields(); setEditingIndex(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">下架单</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingIndex(null); form.resetFields(); setDrawerOpen(true); }}>
            新建下架单
          </Button>
        </div>
      </div>

      <Table columns={columns} dataSource={unshelvingOrders} rowKey="code" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingIndex !== null ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }} width={600}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="boxCode" label="选择数据" rules={[{ required: true }]}>
              <Select placeholder="选择档案盒" onChange={handleBoxChange} showSearch>
                {archiveBoxes.map(b => <Option key={b.code} value={b.code}>{b.code}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="barcode" label="条形码"><Input disabled /></Form.Item>
            <Form.Item name="scanCode" label="扫码输入"><Input disabled /></Form.Item>
            <Form.Item name="boxNo" label="盒号"><Input disabled /></Form.Item>
            <Form.Item name="boxSpec" label="盒规格"><Input disabled /></Form.Item>
            <Form.Item name="fondsName" label="全宗名称"><Input disabled /></Form.Item>
            <Form.Item name="packer" label="装盒人"><Input disabled /></Form.Item>
            <Form.Item name="packDate" label="装盒日期"><Input disabled /></Form.Item>
            <Form.Item name="operator" label="下架人" rules={[{ required: true }]}>
              <Select placeholder="选择下架人">
                {employees.map(e => <Option key={e} value={e}>{e}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="time" label="下架时间">
              <DatePicker showTime format="YYYY-MM-DD HH:mm" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="reason" label="下架说明" style={{ gridColumn: 'span 2' }}>
              <Input.TextArea rows={3} />
            </Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="下架单详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="下架单号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="档案盒编号">{detailItem.boxCode}</Descriptions.Item>
            <Descriptions.Item label="条形码">{detailItem.barcode || '-'}</Descriptions.Item>
            <Descriptions.Item label="扫码输入">{detailItem.scanCode || '-'}</Descriptions.Item>
            <Descriptions.Item label="盒号">{detailItem.boxNo || '-'}</Descriptions.Item>
            <Descriptions.Item label="盒规格">{detailItem.boxSpec || '-'}</Descriptions.Item>
            <Descriptions.Item label="全宗名称">{detailItem.fondsName || '-'}</Descriptions.Item>
            <Descriptions.Item label="装盒人">{detailItem.packer || '-'}</Descriptions.Item>
            <Descriptions.Item label="装盒日期">{detailItem.packDate || '-'}</Descriptions.Item>
            <Descriptions.Item label="下架人">{detailItem.operator || '-'}</Descriptions.Item>
            <Descriptions.Item label="下架时间">{detailItem.time || '-'}</Descriptions.Item>
            <Descriptions.Item label="下架说明" span={2}>{detailItem.reason || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default UnshelvingPage;

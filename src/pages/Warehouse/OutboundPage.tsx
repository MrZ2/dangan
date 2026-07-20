import React, { useState } from 'react';
import { Table, Button, Space, Drawer, Form, Input, Select, DatePicker, Descriptions, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import { printContent, DocInfoTable } from '@/utils/printUtils';
import type { OutboundOrder } from '@/types/warehouse';

const { Option } = Select;
const employees = ['张立','李芳','王强','赵刚','孙丽','周明','陈敏'];

const OutboundPage: React.FC = () => {
  const store = useWarehouseStore();
  const { outboundOrders, warehouses, archiveBoxes, addOutboundOrder, updateOutboundOrder, deleteOutboundOrder } = store;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailItem, setDetailItem] = useState<OutboundOrder | null>(null);
  const [form] = Form.useForm();

  const columns: ColumnsType<OutboundOrder> = [
    { title: '出库单号', dataIndex: 'code', width: 130 },
    { title: '出库案库', dataIndex: 'wh', width: 140 },
    { title: '出库日期', dataIndex: 'date', width: 110 },
    { title: '出库人', dataIndex: 'operator', width: 80 },
    { title: '出库说明', dataIndex: 'reason', width: 180, ellipsis: true },
    { title: '出库明细', dataIndex: 'boxes', width: 200, ellipsis: true,
      render: (v: string[]) => v?.join('、') || '-' },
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
              if (vals.date) vals.date = dayjs(vals.date);
              form.setFieldsValue(vals);
              setDrawerOpen(true);
            }}>编辑</Button>
          <Button type="link" size="small" icon={<PrinterOutlined />} onClick={() => handlePrint(record)}>打印</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteOutboundOrder(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handlePrint = (record: OutboundOrder) => {
    printContent(
      <DocInfoTable title="出库单" items={[
        { label: '出库单号', value: record.code },
        { label: '出库案库', value: record.wh || '' },
        { label: '出库日期', value: record.date || '' },
        { label: '出库人', value: record.operator || '' },
        { label: '出库说明', value: record.reason || '' },
        { label: '出库明细', value: record.boxes?.join('、') || '' },
      ]} />,
      '出库单_' + record.code
    );
  };

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      const vals = { ...values };
      if (vals.date) vals.date = dayjs(vals.date).format('YYYY-MM-DD');
      if (editingIndex !== null) {
        updateOutboundOrder(editingIndex, vals);
        message.success('更新成功');
      } else {
        const code = `CK-2025-${String(store.nextCk).padStart(4, '0')}`;
        addOutboundOrder({ ...vals, code });
        message.success('添加成功');
      }
      setDrawerOpen(false); form.resetFields(); setEditingIndex(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">出库单</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingIndex(null); form.resetFields(); setDrawerOpen(true); }}>
            新建出库单
          </Button>
        </div>
      </div>

      <Table columns={columns} dataSource={outboundOrders} rowKey="code" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingIndex !== null ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }} width={550}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="wh" label="出库案库" rules={[{ required: true }]}>
              <Select placeholder="选择案库">
                {warehouses.map(w => <Option key={w.name} value={w.name}>{w.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="date" label="出库日期">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="operator" label="出库人">
              <Select placeholder="选择出库人" allowClear>
                {employees.map(e => <Option key={e} value={e}>{e}</Option>)}
              </Select>
            </Form.Item>
          </div>
          <Form.Item name="reason" label="出库说明">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="boxes" label="出库明细">
            <Select mode="multiple" placeholder="选择档案盒" allowClear>
              {archiveBoxes.map(b => <Option key={b.code} value={b.code}>{b.code}</Option>)}
            </Select>
          </Form.Item>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="出库单详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={550}>
        {detailItem && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="出库单号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="出库案库">{detailItem.wh || '-'}</Descriptions.Item>
            <Descriptions.Item label="出库日期">{detailItem.date || '-'}</Descriptions.Item>
            <Descriptions.Item label="出库人">{detailItem.operator || '-'}</Descriptions.Item>
            <Descriptions.Item label="出库说明">{detailItem.reason || '-'}</Descriptions.Item>
            <Descriptions.Item label="出库明细">{detailItem.boxes?.join('、') || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default OutboundPage;

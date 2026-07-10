import React, { useState } from 'react';
import { Table, Button, Tag, Space, Drawer, Form, Input, Descriptions, Select, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { ArchiveBox } from '@/types/warehouse';

const { Option } = Select;

const ArchiveBoxPage: React.FC = () => {
  const store = useWarehouseStore();
  const { archiveBoxes, addArchiveBox, updateArchiveBox, deleteArchiveBox } = store;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailItem, setDetailItem] = useState<ArchiveBox | null>(null);
  const [form] = Form.useForm();

  const columns: ColumnsType<ArchiveBox> = [
    { title: '流水号', dataIndex: 'sn', width: 130 },
    { title: '档案盒编号', dataIndex: 'code', width: 140 },
    { title: '条码', dataIndex: 'barcode', width: 120 },
    { title: '规格', dataIndex: 'spec', width: 110 },
    { title: '所属全宗', dataIndex: 'fondsName', width: 100 },
    { title: '所在库房', dataIndex: 'inWH', width: 120 },
    { title: '柜位', dataIndex: 'cabinet', width: 100 },
    { title: '起止案卷', key: 'range', width: 180,
      render: (_, r) => `${r.startCase} ~ ${r.endCase}` },
    { title: '装盒人', dataIndex: 'packer', width: 80 },
    { title: '装盒日期', dataIndex: 'packDate', width: 100 },
    { title: '检验人', dataIndex: 'checker', width: 80 },
    {
      title: '操作', key: 'actions', width: 180, fixed: 'right',
      render: (_, record, index) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingIndex(index); form.setFieldsValue(record); setDrawerOpen(true); }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteArchiveBox(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingIndex !== null) {
        updateArchiveBox(editingIndex, values);
        message.success('更新成功');
      } else {
        const sn = `DH-2025-${String(archiveBoxes.length + 1).padStart(3, '0')}`;
        addArchiveBox({ ...values, sn, submitter: '管理员', submitTime: new Date().toLocaleString('zh-CN'), updateTime: new Date().toLocaleString('zh-CN'), archives: [] });
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingIndex(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">档案盒管理</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingIndex(null); form.resetFields(); setDrawerOpen(true); }}>
            新建档案盒
          </Button>
        </div>
      </div>

      <Table columns={columns} dataSource={archiveBoxes} rowKey="sn" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingIndex !== null ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }} width={600}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="code" label="档案盒编号"><Input /></Form.Item>
            <Form.Item name="barcode" label="条码"><Input /></Form.Item>
            <Form.Item name="spec" label="规格"><Input /></Form.Item>
            <Form.Item name="fondsName" label="所属全宗"><Input /></Form.Item>
            <Form.Item name="inWH" label="所在库房"><Input /></Form.Item>
            <Form.Item name="cabinet" label="柜位"><Input /></Form.Item>
            <Form.Item name="company" label="所属公司"><Input /></Form.Item>
            <Form.Item name="dept" label="部门"><Input /></Form.Item>
            <Form.Item name="packer" label="装盒人"><Input /></Form.Item>
            <Form.Item name="packDate" label="装盒日期"><Input /></Form.Item>
            <Form.Item name="checker" label="检验人"><Input /></Form.Item>
            <Form.Item name="checkTime" label="检验时间"><Input /></Form.Item>
            <Form.Item name="startCase" label="起始案卷"><Input /></Form.Item>
            <Form.Item name="endCase" label="结束案卷"><Input /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="档案盒详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="流水号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="档案盒编号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="条码">{detailItem.barcode}</Descriptions.Item>
            <Descriptions.Item label="规格">{detailItem.spec}</Descriptions.Item>
            <Descriptions.Item label="全宗">{detailItem.fondsName}</Descriptions.Item>
            <Descriptions.Item label="公司">{detailItem.company}</Descriptions.Item>
            <Descriptions.Item label="部门">{detailItem.dept}</Descriptions.Item>
            <Descriptions.Item label="所在库房">{detailItem.inWH}</Descriptions.Item>
            <Descriptions.Item label="柜位">{detailItem.cabinet}</Descriptions.Item>
            <Descriptions.Item label="装盒人">{detailItem.packer}</Descriptions.Item>
            <Descriptions.Item label="装盒日期">{detailItem.packDate}</Descriptions.Item>
            <Descriptions.Item label="检验人">{detailItem.checker}</Descriptions.Item>
            <Descriptions.Item label="检验时间">{detailItem.checkTime}</Descriptions.Item>
            <Descriptions.Item label="起止案卷" span={2}>{detailItem.startCase} ~ {detailItem.endCase}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default ArchiveBoxPage;

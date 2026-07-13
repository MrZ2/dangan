import React, { useState } from 'react';
import { Table, Button, Tag, Space, Drawer, Form, Input, Select, DatePicker, Descriptions, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import { useArchiveStore } from '@/store/useArchiveStore';
import type { ArchiveBox } from '@/types/warehouse';

const { Option } = Select;

const employees = ['张立','李芳','王强','赵刚','孙丽','周明','陈敏'];
const companies = ['XX集团有限公司','XX科技有限公司','XX制造有限公司'];
const depts = ['档案管理部','财务部','人力资源部','工程管理部','采购部','品牌部'];

const ArchiveBoxPage: React.FC = () => {
  const store = useWarehouseStore();
  const archiveStore = useArchiveStore();
  const { archiveBoxes, warehouses, addArchiveBox, updateArchiveBox, deleteArchiveBox } = store;
  const { ledger } = archiveStore;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [detailItem, setDetailItem] = useState<ArchiveBox | null>(null);
  const [form] = Form.useForm();

  const handleWarehouseChange = (whName: string) => {
    const wh = warehouses.find(w => w.name === whName);
    if (wh) {
      form.setFieldsValue({ fondsNo: wh.fondsNo, fondsName: wh.fonds });
    }
  };

  const columns: ColumnsType<ArchiveBox> = [
    { title: '盒号', dataIndex: 'code', width: 140 },
    { title: '条形码', dataIndex: 'barcode', width: 130 },
    { title: '盒规格', dataIndex: 'spec', width: 110 },
    { title: '所属全宗', dataIndex: 'inWH', width: 140 },
    { title: '所属公司', dataIndex: 'company', width: 140, ellipsis: true },
    { title: '所属部门', dataIndex: 'dept', width: 110 },
    { title: '起止案卷', key: 'range', width: 180,
      render: (_, r) => `${r.startCase || '-'} ~ ${r.endCase || '-'}` },
    { title: '装盒人', dataIndex: 'packer', width: 80 },
    { title: '装盒日期', dataIndex: 'packDate', width: 100 },
    { title: '检查人', dataIndex: 'checker', width: 80 },
    {
      title: '操作', key: 'actions', width: 180, fixed: 'right' as const,
      render: (_, record, index) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => {
              setEditingIndex(index);
              const vals = { ...record } as any;
              if (vals.packDate) vals.packDate = dayjs(vals.packDate);
              if (vals.checkTime) vals.checkTime = dayjs(vals.checkTime);
              form.setFieldsValue(vals);
              setDrawerOpen(true);
            }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteArchiveBox(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      const vals = { ...values };
      if (vals.packDate) vals.packDate = dayjs(vals.packDate).format('YYYY-MM-DD');
      if (vals.checkTime) vals.checkTime = dayjs(vals.checkTime).format('YYYY-MM-DD');
      if (editingIndex !== null) {
        updateArchiveBox(editingIndex, vals);
        message.success('更新成功');
      } else {
        const sn = `DH-2025-${String(archiveBoxes.length + 1).padStart(3, '0')}`;
        addArchiveBox({ ...vals, sn, submitter: '管理员', submitTime: new Date().toLocaleString('zh-CN'), updateTime: new Date().toLocaleString('zh-CN'), archives: vals.archives || [] });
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
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingIndex(null); }} width={650}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="code" label="盒号" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="barcode" label="条形码"><Input /></Form.Item>
            <Form.Item name="spec" label="盒规格"><Input /></Form.Item>
            <Form.Item name="inWH" label="所属全宗" rules={[{ required: true }]}>
              <Select placeholder="选择库房" onChange={handleWarehouseChange}>
                {warehouses.map(w => <Option key={w.name} value={w.name}>{w.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="fondsNo" label="全宗号"><Input disabled /></Form.Item>
            <Form.Item name="fondsName" label="全宗名称"><Input disabled /></Form.Item>
            <Form.Item name="company" label="所属公司">
              <Select placeholder="选择公司" allowClear>
                {companies.map(c => <Option key={c} value={c}>{c}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="dept" label="所属部门">
              <Select placeholder="选择部门" allowClear>
                {depts.map(d => <Option key={d} value={d}>{d}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="startCase" label="开始案卷号"><Input /></Form.Item>
            <Form.Item name="endCase" label="结束案卷号"><Input /></Form.Item>
            <Form.Item name="packer" label="装盒人">
              <Select placeholder="选择装盒人" allowClear>
                {employees.map(e => <Option key={e} value={e}>{e}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="packDate" label="装盒日期">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="checker" label="检查人">
              <Select placeholder="选择检查人" allowClear>
                {employees.map(e => <Option key={e} value={e}>{e}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="checkTime" label="检查时间">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="archives" label="装入档案" style={{ gridColumn: 'span 2' }}>
              <Select mode="multiple" placeholder="选择档案" allowClear>
                {ledger.map(a => <Option key={a.code} value={a.code}>{a.code} - {a.title}</Option>)}
              </Select>
            </Form.Item>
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
            <Descriptions.Item label="盒号">{detailItem.code || '-'}</Descriptions.Item>
            <Descriptions.Item label="条形码">{detailItem.barcode || '-'}</Descriptions.Item>
            <Descriptions.Item label="盒规格">{detailItem.spec || '-'}</Descriptions.Item>
            <Descriptions.Item label="所属全宗">{detailItem.inWH || '-'}</Descriptions.Item>
            <Descriptions.Item label="全宗号">{detailItem.fondsNo || '-'}</Descriptions.Item>
            <Descriptions.Item label="全宗名称">{detailItem.fondsName || '-'}</Descriptions.Item>
            <Descriptions.Item label="所属公司">{detailItem.company || '-'}</Descriptions.Item>
            <Descriptions.Item label="所属部门">{detailItem.dept || '-'}</Descriptions.Item>
            <Descriptions.Item label="开始案卷号">{detailItem.startCase || '-'}</Descriptions.Item>
            <Descriptions.Item label="结束案卷号">{detailItem.endCase || '-'}</Descriptions.Item>
            <Descriptions.Item label="装盒人">{detailItem.packer || '-'}</Descriptions.Item>
            <Descriptions.Item label="装盒日期">{detailItem.packDate || '-'}</Descriptions.Item>
            <Descriptions.Item label="检查人">{detailItem.checker || '-'}</Descriptions.Item>
            <Descriptions.Item label="检查时间">{detailItem.checkTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="装入档案" span={2}>
              {detailItem.archives?.map((a: any) => a.caseNo || a).join('、') || '-'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default ArchiveBoxPage;

import React, { useState, useMemo } from 'react';
import { Table, Button, Tag, Space, Input, Select, Drawer, Form, Descriptions, Modal, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined, FileAddOutlined } from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useConfigStore } from '@/store/useConfigStore';
import type { PreArchive } from '@/types/archive';
import type { Category } from '@/types/config';

const { Option } = Select;

const PreArchivePage: React.FC = () => {
  const store = useArchiveStore();
  const { preArchive, addPreArchive, updatePreArchive, deletePreArchive } = store;
  const configStore = useConfigStore();
  const categories = configStore.categories as Category[];
  const cat1Options = categories.filter(c => c.level === 1);
  const cat2Map = new Map<string, Category[]>();
  categories.filter(c => c.level === 2).forEach(c => {
    if (!cat2Map.has(c.parent)) cat2Map.set(c.parent, []);
    cat2Map.get(c.parent)!.push(c);
  });
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PreArchive | null>(null);
  const [detailItem, setDetailItem] = useState<PreArchive | null>(null);
  const [form] = Form.useForm();
  const watchedCat1 = Form.useWatch('cat1', form);

  const filtered = useMemo(() => {
    return preArchive.filter(item => {
      if (searchText && !item.title.includes(searchText) && !item.sn.includes(searchText)) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      return true;
    });
  }, [preArchive, searchText, statusFilter]);

  const columns: ColumnsType<PreArchive> = [
    { title: '流水号', dataIndex: 'sn', width: 130 },
    { title: '来源', dataIndex: 'source', width: 100 },
    { title: '文件标题', dataIndex: 'title', width: 220, ellipsis: true },
    { title: '年度', dataIndex: 'year', width: 70 },
    { title: '文件日期', dataIndex: 'fileDate', width: 100 },
    { title: '一级类目', dataIndex: 'cat1', width: 100 },
    { title: '二级类目', dataIndex: 'cat2', width: 100 },
    { title: '份数', dataIndex: 'copies', width: 60, align: 'center' },
    { title: '提交人', dataIndex: 'submitter', width: 80 },
    { title: '提交部门', dataIndex: 'submitDept', width: 110 },
    { title: '接收日期', dataIndex: 'receiveDate', width: 100 },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (v: string) => (
        <Tag color={v === 'done' ? 'green' : v === 'pending' ? 'orange' : 'red'}>
          {v === 'done' ? '已处理' : v === 'pending' ? '待处理' : '驳回'}
        </Tag>
      ),
    },
    {
      title: '操作', key: 'actions', width: 200, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingItem(record); form.setFieldsValue(record); setDrawerOpen(true); }}>编辑</Button>
          {record.status === 'pending' && (
            <Button type="link" size="small" icon={<FileAddOutlined />}
              onClick={() => { message.success('已生成档案台账记录'); updatePreArchive(record.sn, { status: 'done' }); }}>
              建档
            </Button>
          )}
          <Popconfirm title="确定删除?" onConfirm={() => { deletePreArchive(record.sn); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingItem) {
        updatePreArchive(editingItem.sn, values);
        message.success('更新成功');
      } else {
        const newItem: PreArchive = {
          ...values,
          sn: `PA-2025-${String(preArchive.length + 1).padStart(3, '0')}`,
          submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
          status: 'pending',
          files: [],
        };
        addPreArchive(newItem);
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingItem(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">预归档文件</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingItem(null); form.resetFields(); setDrawerOpen(true); }}>
            新建预归档文件
          </Button>
        </div>
        <div className="toolbar-right">
          <Select
            allowClear
            placeholder="状态筛选"
            style={{ width: 120 }}
            value={statusFilter || undefined}
            onChange={(v) => setStatusFilter(v || '')}
          >
            <Option value="pending">待处理</Option>
            <Option value="done">已处理</Option>
            <Option value="reject">驳回</Option>
          </Select>
          <Input.Search
            placeholder="搜索..."
            style={{ width: 200 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </div>
      </div>

      <Table columns={columns} dataSource={filtered} rowKey="sn" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      {/* Form Drawer */}
      <Drawer title={editingItem ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }} width={600}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="title" label="文件标题" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="source" label="来源" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="year" label="年度"><Input /></Form.Item>
            <Form.Item name="fileDate" label="文件日期"><Input /></Form.Item>
            <Form.Item name="cat1" label="一级类目">
              <Select placeholder="请选择一级类目" allowClear onChange={() => form.setFieldValue('cat2', undefined)}>
                {cat1Options.map(c => <Option key={c.name} value={c.name}>{c.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="cat2" label="二级类目">
              <Select placeholder={watchedCat1 ? '请选择二级类目' : '请先选择一级类目'} allowClear disabled={!watchedCat1}>
                {(cat2Map.get(watchedCat1) || []).map(c => <Option key={c.name} value={c.name}>{c.name}</Option>)}
              </Select>
            </Form.Item>
            <Form.Item name="copies" label="份数"><Input type="number" /></Form.Item>
            <Form.Item name="submitter" label="提交人"><Input /></Form.Item>
            <Form.Item name="submitDept" label="提交部门"><Input /></Form.Item>
            <Form.Item name="receiveDate" label="接收日期"><Input /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      {/* Detail Drawer */}
      <Drawer title="文件详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="流水号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="来源">{detailItem.source}</Descriptions.Item>
            <Descriptions.Item label="文件标题" span={2}>{detailItem.title}</Descriptions.Item>
            <Descriptions.Item label="年度">{detailItem.year}</Descriptions.Item>
            <Descriptions.Item label="文件日期">{detailItem.fileDate}</Descriptions.Item>
            <Descriptions.Item label="一级类目">{detailItem.cat1}</Descriptions.Item>
            <Descriptions.Item label="二级类目">{detailItem.cat2}</Descriptions.Item>
            <Descriptions.Item label="份数">{detailItem.copies}</Descriptions.Item>
            <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
            <Descriptions.Item label="提交部门">{detailItem.submitDept}</Descriptions.Item>
            <Descriptions.Item label="接收日期">{detailItem.receiveDate}</Descriptions.Item>
            <Descriptions.Item label="状态">{detailItem.status}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{detailItem.updateTime}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default PreArchivePage;

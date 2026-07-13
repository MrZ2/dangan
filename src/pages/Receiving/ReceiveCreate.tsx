import React, { useState, useMemo } from 'react';
import { Table, Button, Tag, Space, Input, Drawer, Form, Descriptions, Select, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useConfigStore } from '@/store/useConfigStore';
import type { ReceiveArchive } from '@/types/archive';
import type { Category } from '@/types/config';

const { Option } = Select;
const secLevelColors: Record<string, string> = { '公开': 'green', '内部': 'orange', '秘密': 'gold', '机密': 'red', '绝密': 'magenta' };

const ReceiveCreate: React.FC = () => {
  const store = useArchiveStore();
  const { receiveArchives, addReceiveArchive, updateReceiveArchive, deleteReceiveArchive } = store;
  const configStore = useConfigStore();
  const categories = configStore.categories as Category[];
  const cat1Options = categories.filter(c => c.level === 1);
  const cat2Map = new Map<string, Category[]>();
  categories.filter(c => c.level === 2).forEach(c => {
    if (!cat2Map.has(c.parent)) cat2Map.set(c.parent, []);
    cat2Map.get(c.parent)!.push(c);
  });
  const [searchText, setSearchText] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ReceiveArchive | null>(null);
  const [detailItem, setDetailItem] = useState<ReceiveArchive | null>(null);
  const [form] = Form.useForm();
  const watchedCat1 = Form.useWatch('cat1', form);

  const filtered = useMemo(() => {
    if (!searchText) return receiveArchives;
    return receiveArchives.filter(item =>
      item.title.includes(searchText) || item.code.includes(searchText) || item.sn.includes(searchText)
    );
  }, [receiveArchives, searchText]);

  const columns: ColumnsType<ReceiveArchive> = [
    { title: '流水号', dataIndex: 'sn', width: 130 },
    { title: '建档日期', dataIndex: 'archDate', width: 100 },
    { title: '档案号', dataIndex: 'code', width: 120 },
    {
      title: '密级', dataIndex: 'secLv', width: 80,
      render: (v: string) => <Tag color={secLevelColors[v]}>{v}</Tag>,
    },
    { title: '文件标题', dataIndex: 'title', width: 200, ellipsis: true },
    { title: '年度', dataIndex: 'year', width: 70 },
    { title: '文件日期', dataIndex: 'fileDate', width: 100 },
    { title: '一级类目', dataIndex: 'cat1', width: 100 },
    { title: '二级类目', dataIndex: 'cat2', width: 100 },
    { title: '份数', dataIndex: 'copies', width: 60, align: 'center' },
    { title: '责任人', dataIndex: 'respPerson', width: 80 },
    { title: '责任部门', dataIndex: 'respDept', width: 110 },
    { title: '提交人', dataIndex: 'submitter', width: 80 },
    { title: '提交时间', dataIndex: 'submitTime', width: 150 },
    {
      title: '操作', key: 'actions', width: 180, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => { setDetailItem(record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => { setEditingItem(record); form.setFieldsValue(record); setDrawerOpen(true); }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteReceiveArchive(record.sn); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingItem) {
        updateReceiveArchive(editingItem.sn, values);
        message.success('更新成功');
      } else {
        const sn = `JS-2025-${String(store.nextJs).padStart(3, '0')}`;
        addReceiveArchive({
          ...values,
          sn,
          submitter: '管理员',
          submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
          files: [],
        });
        message.success('添加成功');
      }
      setDrawerOpen(false);
      form.resetFields();
      setEditingItem(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">接收建档</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingItem(null); form.resetFields(); setDrawerOpen(true); }}>
            新建接收建档
          </Button>
        </div>
        <div className="toolbar-right">
          <Input.Search placeholder="搜索..." style={{ width: 200 }}
            value={searchText} onChange={(e) => setSearchText(e.target.value)} allowClear />
        </div>
      </div>

      <Table columns={columns} dataSource={filtered} rowKey="sn" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingItem ? '编辑' : '新建'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }} width={640}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="title" label="文件标题" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="code" label="档案号"><Input /></Form.Item>
            <Form.Item name="secLv" label="密级">
              <Select>{['公开', '内部', '秘密', '机密', '绝密'].map(v => <Option key={v} value={v}>{v}</Option>)}</Select>
            </Form.Item>
            <Form.Item name="respPerson" label="责任人"><Input /></Form.Item>
            <Form.Item name="respDept" label="责任部门"><Input /></Form.Item>
            <Form.Item name="fondsName" label="所属全宗"><Input /></Form.Item>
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
            <Form.Item name="archDate" label="建档日期"><Input /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={600}>
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="流水号">{detailItem.sn}</Descriptions.Item>
            <Descriptions.Item label="档案号">{detailItem.code}</Descriptions.Item>
            <Descriptions.Item label="文件标题" span={2}>{detailItem.title}</Descriptions.Item>
            <Descriptions.Item label="密级">{detailItem.secLv}</Descriptions.Item>
            <Descriptions.Item label="责任人">{detailItem.respPerson}</Descriptions.Item>
            <Descriptions.Item label="责任部门">{detailItem.respDept}</Descriptions.Item>
            <Descriptions.Item label="所属全宗">{detailItem.fondsName}</Descriptions.Item>
            <Descriptions.Item label="年度">{detailItem.year}</Descriptions.Item>
            <Descriptions.Item label="文件日期">{detailItem.fileDate}</Descriptions.Item>
            <Descriptions.Item label="一级类目">{detailItem.cat1}</Descriptions.Item>
            <Descriptions.Item label="二级类目">{detailItem.cat2}</Descriptions.Item>
            <Descriptions.Item label="份数">{detailItem.copies}</Descriptions.Item>
            <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default ReceiveCreate;

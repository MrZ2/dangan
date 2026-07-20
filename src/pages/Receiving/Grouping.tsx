import React, { useState, useMemo } from 'react';
import { Table, Button, Space, Drawer, Descriptions, Input, Select, Form, message, Popconfirm, Modal, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useConfigStore } from '@/store/useConfigStore';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { CaseFile, CaseArchive } from '@/types/archive';

const { Option } = Select;

const Grouping: React.FC = () => {
  const store = useArchiveStore();
  const { caseFiles, addCaseFile, updateCaseFile, deleteCaseFile, ledger, updateLedgerItem } = store;
  const configStore = useConfigStore();
  const warehouseStore = useWarehouseStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CaseFile | null>(null);
  const [detailItem, setDetailItem] = useState<CaseFile | null>(null);
  const [form] = Form.useForm();
  const [addArchiveModal, setAddArchiveModal] = useState(false);
  const [selectedArchiveKeys, setSelectedArchiveKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const filtered = useMemo(() => {
    if (!searchText) return caseFiles;
    return caseFiles.filter(item =>
      item.name.includes(searchText) || item.sn.includes(searchText) || item.code.includes(searchText)
    );
  }, [caseFiles, searchText]);

  const columns: ColumnsType<CaseFile> = [
    { title: '案卷号', dataIndex: 'sn', width: 130 },
    { title: '全宗', dataIndex: 'fonds', width: 100 },
    { title: '全宗号', dataIndex: 'fondsNo', width: 80 },
    { title: '库房', dataIndex: 'whName', width: 120 },
    { title: '案卷名称', dataIndex: 'name', width: 200, ellipsis: true },
    { title: '密级', dataIndex: 'secLv', width: 70 },
    { title: '存放档案盒', dataIndex: 'box', width: 130 },
    { title: '档案数', key: 'archiveCount', width: 70, align: 'center',
      render: (_, r) => r.archives.length },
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
          <Popconfirm title="确定删除?" onConfirm={() => { deleteCaseFile(record.sn); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingItem) {
        updateCaseFile(editingItem.sn, values);
        message.success('更新成功');
      } else {
        const sn = `AJ-2025-${String(store.nextAj).padStart(3, '0')}`;
        addCaseFile({
          ...values,
          sn,
          submitter: '管理员',
          submitTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
          archives: [],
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
      <h2 className="page-title">档案组卷</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingItem(null); form.resetFields(); setDrawerOpen(true); }}>
            新建案卷
          </Button>
          {selectedRowKeys.length > 0 && (
            <Popconfirm title={`确定删除选中的 ${selectedRowKeys.length} 条？`} onConfirm={() => {
              selectedRowKeys.forEach(k => deleteCaseFile(String(k)));
              message.success(`已删除 ${selectedRowKeys.length} 条`);
              setSelectedRowKeys([]);
            }}>
              <Button danger icon={<DeleteOutlined />}>批量删除({selectedRowKeys.length})</Button>
            </Popconfirm>
          )}
        </div>
        <div className="toolbar-right">
          <Input.Search placeholder="搜索案卷..." style={{ width: 200 }}
            value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
        </div>
      </div>

      <Table columns={columns} dataSource={filtered} rowKey="sn" scroll={{ x: 'max-content' }}
        rowSelection={{ selectedRowKeys, onChange: (keys) => setSelectedRowKeys(keys) }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer title={editingItem ? '编辑案卷' : '新建案卷'} open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }} width={600}>
        <Form form={form} layout="vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="name" label="案卷名称" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="code" label="案卷编号"><Input /></Form.Item>
            <Form.Item name="fonds" label="所属全宗">
              <Select placeholder="选择全宗" allowClear showSearch optionFilterProp="label"
                options={configStore.fonds.map(f => ({ label: f.name, value: f.name }))} />
            </Form.Item>
            <Form.Item name="fondsNo" label="全宗号"><Input /></Form.Item>
            <Form.Item name="whName" label="库房名称">
              <Select placeholder="选择库房" allowClear showSearch optionFilterProp="label"
                options={warehouseStore.warehouses.map(w => ({ label: w.name, value: w.name }))} />
            </Form.Item>
            <Form.Item name="whNo" label="库房编号"><Input /></Form.Item>
            <Form.Item name="secLv" label="密级">
              <Select>{['公开', '内部', '秘密', '机密', '绝密'].map(v => <Option key={v} value={v}>{v}</Option>)}</Select>
            </Form.Item>
            <Form.Item name="box" label="档案盒编号"><Input /></Form.Item>
            <Form.Item name="desc" label="描述"><Input.TextArea rows={2} /></Form.Item>
          </div>
        </Form>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setEditingItem(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>

      <Drawer title="案卷详情" open={detailOpen}
        onClose={() => { setDetailOpen(false); setDetailItem(null); }} width={700}>
        {detailItem && (
          <>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="案卷号">{detailItem.sn}</Descriptions.Item>
              <Descriptions.Item label="案卷编号">{detailItem.code}</Descriptions.Item>
              <Descriptions.Item label="案卷名称" span={2}>{detailItem.name}</Descriptions.Item>
              <Descriptions.Item label="全宗">{detailItem.fonds}</Descriptions.Item>
              <Descriptions.Item label="全宗号">{detailItem.fondsNo}</Descriptions.Item>
              <Descriptions.Item label="库房">{detailItem.whName}</Descriptions.Item>
              <Descriptions.Item label="库房编号">{detailItem.whNo}</Descriptions.Item>
              <Descriptions.Item label="密级">{detailItem.secLv}</Descriptions.Item>
              <Descriptions.Item label="档案盒">{detailItem.box}</Descriptions.Item>
              <Descriptions.Item label="描述" span={2}>{detailItem.desc}</Descriptions.Item>
              <Descriptions.Item label="提交人">{detailItem.submitter}</Descriptions.Item>
              <Descriptions.Item label="提交时间">{detailItem.submitTime}</Descriptions.Item>
            </Descriptions>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 8px' }}>
              <h4 style={{ margin: 0 }}>案卷内档案 ({detailItem.archives.length})</h4>
              <Button type="primary" size="small" icon={<PlusOutlined />}
                onClick={() => { setSelectedArchiveKeys([]); setAddArchiveModal(true); }}>
                添加档案
              </Button>
            </div>
            <Table dataSource={detailItem.archives} rowKey="uuid" pagination={false} size="small"
              columns={[
                { title: '序号', dataIndex: 'seq', width: 50 },
                { title: '档案号', dataIndex: 'code', width: 120 },
                { title: '标题', dataIndex: 'title', width: 180 },
                { title: '类别', render: (_, r) => `${r.cat1}/${r.cat2}`, width: 120 },
                { title: '年度', dataIndex: 'year', width: 60 },
                { title: '责任人', dataIndex: 'respPerson', width: 80 },
                {
                  title: '操作', key: 'act', width: 70,
                  render: (_, r) => (
                    <Popconfirm title="确定移除？" onConfirm={() => {
                      const newArchives = detailItem.archives.filter(a => a.uuid !== r.uuid);
                      updateCaseFile(detailItem.sn, { archives: newArchives });
                      // Clear case info in ledger
                      const ledgerItem = ledger.find(l => l.code === r.code);
                      if (ledgerItem) updateLedgerItem(ledgerItem.sn, { caseNo: '', caseName: '' });
                      setDetailItem({ ...detailItem, archives: newArchives });
                      message.success('已移除');
                    }}>
                      <Button type="link" size="small" danger icon={<MinusCircleOutlined />}>移除</Button>
                    </Popconfirm>
                  ),
                },
              ]}
            />
          </>
        )}
      </Drawer>

      {/* Add archives modal */}
      <Modal title="添加档案到案卷" open={addArchiveModal}
        onCancel={() => setAddArchiveModal(false)}
        onOk={() => {
          if (!detailItem || selectedArchiveKeys.length === 0) { message.warning('请选择档案'); return; }
          const existing = new Set(detailItem.archives.map(a => a.code));
          let count = 0;
          const newArchives = [...detailItem.archives];
          selectedArchiveKeys.forEach(key => {
            const ledgerItem = ledger.find(l => l.sn === String(key));
            if (ledgerItem && !existing.has(ledgerItem.code)) {
              const ca: CaseArchive = {
                seq: newArchives.length + 1,
                code: ledgerItem.code, title: ledgerItem.title,
                cat1: ledgerItem.cat1, cat2: ledgerItem.cat2,
                year: ledgerItem.year, respPerson: ledgerItem.respPerson,
                respDept: ledgerItem.respDept, pages: ledgerItem.pages,
                summary: ledgerItem.summary, uuid: ledgerItem.sn + '_' + Date.now(),
              };
              newArchives.push(ca);
              updateLedgerItem(ledgerItem.sn, { caseNo: detailItem.sn, caseName: detailItem.name });
              count++;
            }
          });
          updateCaseFile(detailItem.sn, { archives: newArchives });
          setDetailItem({ ...detailItem, archives: newArchives });
          setAddArchiveModal(false);
          message.success(`已添加 ${count} 条档案`);
        }}
        width={700} okText="添加" cancelText="取消">
        <Table dataSource={ledger.filter(l => !detailItem?.archives.some(a => a.code === l.code))}
          rowKey="sn" size="small" scroll={{ y: 300 }}
          rowSelection={{ selectedRowKeys: selectedArchiveKeys, onChange: keys => setSelectedArchiveKeys(keys) }}
          pagination={{ pageSize: 8 }}
          columns={[
            { title: '流水号', dataIndex: 'sn', width: 120 },
            { title: '档案号', dataIndex: 'code', width: 110 },
            { title: '标题', dataIndex: 'title', width: 180, ellipsis: true },
            { title: '年度', dataIndex: 'year', width: 60 },
            { title: '密级', dataIndex: 'secLv', width: 70,
              render: (v: string) => <Tag>{v}</Tag> },
          ]}
        />
      </Modal>
    </div>
  );
};

export default Grouping;

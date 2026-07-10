import React, { useState } from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, message, Upload, Steps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, UploadOutlined, InboxOutlined } from '@ant-design/icons';
import { useArchiveStore } from '@/store/useArchiveStore';
import type { BuildDoc } from '@/types/archive';

const { Option } = Select;
const { Dragger } = Upload;

const BatchUpload: React.FC = () => {
  const store = useArchiveStore();
  const { buildDocs, addBuildDoc, updateBuildDoc, deleteBuildDoc } = store;
  const [showNewDoc, setShowNewDoc] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState(1);
  const [form] = Form.useForm();

  const columns: ColumnsType<BuildDoc> = [
    { title: '建档单号', dataIndex: 'id', width: 130 },
    { title: '档案号', dataIndex: 'code', width: 120 },
    { title: '档案名称', dataIndex: 'name', width: 200, ellipsis: true },
    { title: '类别', dataIndex: 'cat', width: 100 },
    { title: '文件数量', dataIndex: 'fileCount', width: 80, align: 'center' },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v: string) => (
        <Tag color={v === 'uploaded' ? 'green' : v === 'pending' ? 'orange' : 'default'}>
          {v === 'uploaded' ? '已上传' : v === 'pending' ? '待上传' : v}
        </Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'createTime', width: 150 },
    { title: '备注', dataIndex: 'note', width: 160, ellipsis: true },
    {
      title: '操作', key: 'actions', width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => {
            updateBuildDoc(record.id, { status: 'uploaded' });
            message.success('上传成功');
          }}>上传</Button>
          <Button type="link" size="small" danger onClick={() => {
            deleteBuildDoc(record.id);
            message.success('删除成功');
          }}>删除</Button>
        </Space>
      ),
    },
  ];

  const handleCreateDoc = () => {
    form.validateFields().then((values) => {
      const newDoc: BuildDoc = {
        id: `JD-2025-${String(store.nextJd).padStart(3, '0')}`,
        code: values.code || `DA-2025-${String(100 + store.nextJd).padStart(3, '0')}`,
        ...values,
        status: 'pending',
        createTime: new Date().toLocaleString('zh-CN'),
      };
      addBuildDoc(newDoc);
      message.success('建档单创建成功');
      setShowNewDoc(false);
      form.resetFields();
    });
  };

  return (
    <div>
      <h2 className="page-title">批量上传档案</h2>

      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setShowNewDoc(true); }}>
            新建建档单
          </Button>
          <Button icon={<UploadOutlined />} onClick={() => { setImportStep(1); setShowImport(true); }}>
            导入Excel
          </Button>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={buildDocs}
        rowKey="id"
        pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
        size="middle"
      />

      {/* New Doc Modal */}
      <Modal
        title="新建建档单"
        open={showNewDoc}
        onCancel={() => setShowNewDoc(false)}
        onOk={handleCreateDoc}
        okText="创建"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="档案名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="档案号">
            <Input placeholder="留空自动生成" />
          </Form.Item>
          <Form.Item name="cat" label="类别" rules={[{ required: true }]}>
            <Select>
              {['文书档案', '科技档案', '会计档案', '人事档案'].map(v => (
                <Option key={v} value={v}>{v}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="fileCount" label="文件数量">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="note" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Import Wizard Modal */}
      <Modal
        title="导入档案数据"
        open={showImport}
        onCancel={() => setShowImport(false)}
        width={700}
        footer={
          <Space>
            <Button onClick={() => setShowImport(false)}>取消</Button>
            {importStep < 3 && (
              <Button type="primary" onClick={() => setImportStep(importStep + 1)}>
                {importStep === 1 ? '下一步' : '开始导入'}
              </Button>
            )}
            {importStep === 3 && (
              <Button type="primary" onClick={() => { message.success('导入成功'); setShowImport(false); }}>
                完成
              </Button>
            )}
          </Space>
        }
      >
        <Steps current={importStep - 1} style={{ marginBottom: 24 }}>
          <Steps.Step title="上传文件" />
          <Steps.Step title="字段映射" />
          <Steps.Step title="导入完成" />
        </Steps>

        {importStep === 1 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Dragger
              accept=".xlsx,.xls,.csv"
              style={{ padding: 30 }}
            >
              <p className="ant-upload-drag-icon"><InboxOutlined style={{ fontSize: 48, color: '#1677ff' }} /></p>
              <p style={{ fontSize: 16, marginTop: 8 }}>点击或拖拽文件到此处上传</p>
              <p style={{ color: '#8c8c8c' }}>支持 .xlsx / .xls / .csv 格式</p>
            </Dragger>
          </div>
        )}

        {importStep === 2 && (
          <div style={{ padding: 20 }}>
            <p style={{ marginBottom: 16, color: '#8c8c8c' }}>
              请确认字段映射关系，系统已自动匹配大部分字段。
            </p>
            <Table
              dataSource={[
                { excel: '档案号', system: 'code', key: '1' },
                { excel: '文件标题', system: 'title', key: '2' },
                { excel: '年度', system: 'year', key: '3' },
                { excel: '保密等级', system: 'secLv', key: '4' },
                { excel: '一级类目', system: 'cat1', key: '5' },
                { excel: '责任人', system: 'respPerson', key: '6' },
              ]}
              columns={[
                { title: 'Excel列名', dataIndex: 'excel', key: 'excel' },
                { title: '系统字段', dataIndex: 'system', key: 'system' },
              ]}
              pagination={false}
              size="small"
            />
          </div>
        )}

        {importStep === 3 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>✅</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#52c41a' }}>5</div>
            <div style={{ fontSize: 14, color: '#8c8c8c', marginTop: 8 }}>条数据导入成功</div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BatchUpload;

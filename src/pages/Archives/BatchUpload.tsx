import React, { useState } from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, message, Upload, Steps, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, UploadOutlined, InboxOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import { useArchiveStore } from '@/store/useArchiveStore';
import type { BuildDoc, ArchiveLedger } from '@/types/archive';

const { Option } = Select;
const { Dragger } = Upload;
const { Text } = Typography;

const SYSTEM_FIELDS = [
  { key: 'code', label: '\u6863\u6848\u53f7' },
  { key: 'name', label: '\u6863\u6848\u540d\u79f0' },
  { key: 'cat', label: '\u7c7b\u522b' },
  { key: 'fileCount', label: '\u6587\u4ef6\u6570\u91cf' },
  { key: 'note', label: '\u5907\u6ce8' },
];

const AUTO_MAP: Record<string, string> = {
  '\u6863\u6848\u53f7': 'code', 'code': 'code', '\u7f16\u53f7': 'code',
  '\u6863\u6848\u540d\u79f0': 'name', '\u540d\u79f0': 'name', '\u6807\u9898': 'name', 'name': 'name',
  '\u7c7b\u522b': 'cat', '\u5206\u7c7b': 'cat', '\u7c7b\u578b': 'cat', 'cat': 'cat',
  '\u6587\u4ef6\u6570\u91cf': 'fileCount', '\u6570\u91cf': 'fileCount', '\u4efd\u6570': 'fileCount', 'count': 'fileCount',
  '\u5907\u6ce8': 'note', '\u8bf4\u660e': 'note', 'note': 'note', 'remark': 'note',
};

interface MappingRow {
  key: string;
  excelCol: string;
  systemField: string;
}

interface ParsedData {
  headers: string[];
  rows: Record<string, unknown>[];
}

const BatchUpload: React.FC = () => {
  const store = useArchiveStore();
  const { buildDocs, addBuildDoc, updateBuildDoc, deleteBuildDoc, addLedgerItem, getNextSn, getNextCode } = store;
  const [showNewDoc, setShowNewDoc] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState(1);
  const [form] = Form.useForm();

  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [mapping, setMapping] = useState<MappingRow[]>([]);
  const [importedCount, setImportedCount] = useState(0);
  const [fileName, setFileName] = useState('');

  const columns: ColumnsType<BuildDoc> = [
    { title: '\u5efa\u6863\u5355\u53f7', dataIndex: 'id', width: 130 },
    { title: '\u6863\u6848\u53f7', dataIndex: 'code', width: 120 },
    { title: '\u6863\u6848\u540d\u79f0', dataIndex: 'name', width: 200, ellipsis: true },
    { title: '\u7c7b\u522b', dataIndex: 'cat', width: 100 },
    { title: '\u6587\u4ef6\u6570\u91cf', dataIndex: 'fileCount', width: 80, align: 'center' },
    {
      title: '\u72b6\u6001', dataIndex: 'status', width: 100,
      render: (v: string) => (
        <Tag color={v === 'uploaded' ? 'green' : v === 'pending' ? 'orange' : 'default'}>
          {v === 'uploaded' ? '已归档' : v === 'pending' ? '待归档' : v}
        </Tag>
      ),
    },
    { title: '\u521b\u5efa\u65f6\u95f4', dataIndex: 'createTime', width: 150 },
    { title: '\u5907\u6ce8', dataIndex: 'note', width: 160, ellipsis: true },
    {
      title: '\u64cd\u4f5c', key: 'actions', width: 150,
      render: (_, record) => (
        <Space size="small">
          {record.status !== 'uploaded' && (
            <Button type="link" size="small" onClick={() => {
              const ledgerItem: ArchiveLedger = {
                sn: getNextSn(), code: getNextCode(),
                year: String(new Date().getFullYear()), title: record.name,
                secLv: '内部', copies: record.fileCount || 1,
                cat1: record.cat || '', cat2: '',
                respPerson: '', respDept: '',
                transferPerson: '', transferDept: '',
                fileDate: '', receiveDate: new Date().toLocaleDateString('zh-CN'),
                pages: 0, summary: '', fondsNo: '', fondsName: '',
                whName: '', whNo: '', caseNo: '', caseName: '', seqNo: '',
                borrowStatus: '在库', borrower: '', preserveStatus: '正常',
                destroyTime: '', checkResult: '', checkTime: '',
                submitter: '管理员',
                submitTime: new Date().toLocaleString('zh-CN'),
                updateTime: new Date().toLocaleString('zh-CN'),
                files: [],
              };
              addLedgerItem(ledgerItem);
              updateBuildDoc(record.id, { status: 'uploaded', note: record.note ? `${record.note}（已归档至台账 ${ledgerItem.sn}）` : `已归档至台账 ${ledgerItem.sn}` });
              message.success(`已归档，生成台账记录 ${ledgerItem.sn}`);
            }}>归档</Button>
          )}
          <Button type="link" size="small" danger onClick={() => {
            deleteBuildDoc(record.id);
            message.success('删除成功');
          }}>{'删除'}</Button>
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
      message.success('\u5efa\u6863\u5355\u521b\u5efa\u6210\u529f');
      setShowNewDoc(false);
      form.resetFields();
    });
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
        const headers = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];

        const autoMapping: MappingRow[] = headers.map((h, i) => ({
          key: String(i),
          excelCol: h,
          systemField: AUTO_MAP[h] || AUTO_MAP[h.toLowerCase()] || '',
        }));

        setParsedData({ headers, rows: jsonData });
        setMapping(autoMapping);
        setFileName(file.name);
        setImportStep(2);
        message.success(`\u6210\u529f\u89e3\u6790 ${jsonData.length} \u884c\u6570\u636e`);
      } catch {
        message.error('\u6587\u4ef6\u89e3\u6790\u5931\u8d25\uff0c\u8bf7\u68c0\u67e5\u6587\u4ef6\u683c\u5f0f');
      }
    };
    reader.readAsArrayBuffer(file);
    return false;
  };

  const handleImport = () => {
    if (!parsedData || parsedData.rows.length === 0) {
      message.warning('\u6ca1\u6709\u53ef\u5bfc\u5165\u7684\u6570\u636e');
      return;
    }

    const fieldMap: Record<string, string> = {};
    mapping.forEach((m) => {
      if (m.systemField) {
        fieldMap[m.excelCol] = m.systemField;
      }
    });

    let count = 0;
    const usedFields = new Set(mapping.filter(m => m.systemField).map(m => m.systemField));
    if (usedFields.size === 0) {
      message.warning('\u8bf7\u81f3\u5c11\u914d\u7f6e\u4e00\u4e2a\u5b57\u6bb5\u6620\u5c04');
      return;
    }

    parsedData.rows.forEach((row) => {
      const mapped: Record<string, unknown> = {};
      for (const [excelCol, sysField] of Object.entries(fieldMap)) {
        mapped[sysField] = row[excelCol] ?? '';
      }

      const docId = `JD-2025-${String(store.nextJd + count).padStart(3, '0')}`;
      const doc: BuildDoc = {
        id: docId,
        code: (mapped.code as string) || `DA-2025-${String(100 + store.nextJd + count).padStart(3, '0')}`,
        name: (mapped.name as string) || `\u5bfc\u5165\u6863\u6848-${docId}`,
        cat: (mapped.cat as string) || '\u672a\u5206\u7c7b',
        fileCount: Number(mapped.fileCount) || 1,
        status: 'pending',
        createTime: new Date().toLocaleString('zh-CN'),
        note: (mapped.note as string) || `\u4ece ${fileName} \u5bfc\u5165`,
      };
      addBuildDoc(doc);
      count++;
    });

    setImportedCount(count);
    setImportStep(3);
    message.success(`\u6210\u529f\u5bfc\u5165 ${count} \u6761\u6570\u636e`);
  };

  const resetImport = () => {
    setShowImport(false);
    setImportStep(1);
    setParsedData(null);
    setMapping([]);
    setImportedCount(0);
    setFileName('');
  };

  return (
    <div>
      <h2 className="page-title">{'\u6279\u91cf\u4e0a\u4f20\u6863\u6848'}</h2>

      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setShowNewDoc(true); }}>
            {'\u65b0\u5efa\u5efa\u6863\u5355'}
          </Button>
          <Button icon={<UploadOutlined />} onClick={() => { setImportStep(1); setShowImport(true); }}>
            {'\u5bfc\u5165Excel'}
          </Button>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={buildDocs}
        rowKey="id"
        pagination={{ pageSize: 10, showTotal: (total) => `\u5171 ${total} \u6761` }}
        size="middle"
      />

      <Modal
        title={'\u65b0\u5efa\u5efa\u6863\u5355'}
        open={showNewDoc}
        onCancel={() => setShowNewDoc(false)}
        onOk={handleCreateDoc}
        okText={'\u521b\u5efa'}
        cancelText={'\u53d6\u6d88'}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label={'\u6863\u6848\u540d\u79f0'} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label={'\u6863\u6848\u53f7'}>
            <Input placeholder={'\u7559\u7a7a\u81ea\u52a8\u751f\u6210'} />
          </Form.Item>
          <Form.Item name="cat" label={'\u7c7b\u522b'} rules={[{ required: true }]}>
            <Select>
              {['\u6587\u4e66\u6863\u6848', '\u79d1\u6280\u6863\u6848', '\u4f1a\u8ba1\u6863\u6848', '\u4eba\u4e8b\u6863\u6848'].map(v => (
                <Option key={v} value={v}>{v}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="fileCount" label={'\u6587\u4ef6\u6570\u91cf'}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="note" label={'\u5907\u6ce8'}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={'\u5bfc\u5165\u6863\u6848\u6570\u636e'}
        open={showImport}
        onCancel={resetImport}
        width={700}
        footer={
          <Space>
            <Button onClick={resetImport}>{'\u53d6\u6d88'}</Button>
            {importStep === 1 && (
              <Button disabled={!parsedData} onClick={() => setImportStep(2)}>
                {'\u4e0b\u4e00\u6b65'}
              </Button>
            )}
            {importStep === 2 && (
              <Button type="primary" onClick={handleImport}>
                {'\u5f00\u59cb\u5bfc\u5165'}
              </Button>
            )}
            {importStep === 3 && (
              <Button type="primary" onClick={resetImport}>
                {'\u5b8c\u6210'}
              </Button>
            )}
          </Space>
        }
      >
        <Steps current={importStep - 1} style={{ marginBottom: 24 }}>
          <Steps.Step title={'\u4e0a\u4f20\u6587\u4ef6'} />
          <Steps.Step title={'\u5b57\u6bb5\u6620\u5c04'} />
          <Steps.Step title={'\u5bfc\u5165\u5b8c\u6210'} />
        </Steps>

        {importStep === 1 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Dragger
              accept=".xlsx,.xls,.csv"
              showUploadList={false}
              beforeUpload={handleFileUpload}
              style={{ padding: 30 }}
            >
              <p className="ant-upload-drag-icon"><InboxOutlined style={{ fontSize: 48, color: '#1677ff' }} /></p>
              <p style={{ fontSize: 16, marginTop: 8 }}>{'\u70b9\u51fb\u6216\u62d6\u62fd\u6587\u4ef6\u5230\u6b64\u5904\u4e0a\u4f20'}</p>
              <p style={{ color: '#8c8c8c' }}>{'\u652f\u6301 .xlsx / .xls / .csv \u683c\u5f0f'}</p>
            </Dragger>
            {parsedData && (
              <div style={{ marginTop: 16, padding: 12, background: '#f6ffed', borderRadius: 8, border: '1px solid #b7eb8f' }}>
                <Text strong style={{ color: '#52c41a' }}>{'\u5df2\u89e3\u6790\uff1a'}{fileName}</Text>
                <br />
                <Text type="secondary">{'\u68c0\u6d4b\u5230'} {parsedData.headers.length} {'\u4e2a\u5b57\u6bb5\uff0c'} {parsedData.rows.length} {'\u884c\u6570\u636e'}</Text>
              </div>
            )}
          </div>
        )}

        {importStep === 2 && (
          <div style={{ padding: '0 20px' }}>
            <p style={{ marginBottom: 16, color: '#8c8c8c' }}>
              {'\u8bf7\u786e\u8ba4\u5b57\u6bb5\u6620\u5c04\u5173\u7cfb\uff0c\u7cfb\u7edf\u5df2\u81ea\u52a8\u5339\u914d\u5927\u90e8\u5206\u5b57\u6bb5\u3002\u672a\u6620\u5c04\u7684 Excel \u5217\u5c06\u88ab\u5ffd\u7565\u3002'}
            </p>
            <Table
              dataSource={mapping}
              rowKey="key"
              columns={[
                { title: 'Excel\u5217\u540d', dataIndex: 'excelCol', key: 'excelCol', width: 200 },
                {
                  title: '\u6620\u5c04\u5230\u7cfb\u7edf\u5b57\u6bb5', key: 'systemField', width: 200,
                  render: (_, record) => (
                    <Select
                      style={{ width: '100%' }}
                      allowClear
                      placeholder={'\u4e0d\u6620\u5c04'}
                      value={record.systemField || undefined}
                      onChange={(val) => {
                        setMapping(prev =>
                          prev.map(m => m.key === record.key ? { ...m, systemField: val || '' } : m)
                        );
                      }}
                    >
                      {SYSTEM_FIELDS.map(f => (
                        <Option key={f.key} value={f.key}
                          disabled={mapping.some(m => m.systemField === f.key && m.key !== record.key)}>
                          {f.label}
                        </Option>
                      ))}
                    </Select>
                  ),
                },
                {
                  title: '\u793a\u4f8b\u503c', key: 'sample', width: 200,
                  render: (_, record) => {
                    if (!parsedData || parsedData.rows.length === 0) return '-';
                    const val = parsedData.rows[0][record.excelCol];
                    return <Text ellipsis style={{ maxWidth: 180 }}>{String(val ?? '-')}</Text>;
                  },
                },
              ]}
              pagination={false}
              size="small"
            />
          </div>
        )}

        {importStep === 3 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>{'\u2705'}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#52c41a' }}>{importedCount}</div>
            <div style={{ fontSize: 14, color: '#8c8c8c', marginTop: 8 }}>{'\u6761\u6570\u636e\u5bfc\u5165\u6210\u529f'}</div>
            <div style={{ fontSize: 12, color: '#bbb', marginTop: 4 }}>{'\u6765\u6e90\u6587\u4ef6\uff1a'}{fileName}</div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BatchUpload;

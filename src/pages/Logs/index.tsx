import React, { useState, useMemo } from 'react';
import { Table, Tag, Space, Select, Input, Drawer, Descriptions } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { useLogStore } from '@/store/useLogStore';
import type { OperationLog } from '@/types/common';

const { Option } = Select;

const actionColor: Record<string, string> = {
  '新增': 'green', '编辑': 'blue', '删除': 'red', '审批': 'orange', '归还': 'purple',
};
const moduleColor: Record<string, string> = {
  '档案管理': 'blue', '借阅管理': 'green', '库房管理': 'orange', '基础配置': 'purple', '审批管理': 'cyan',
};

const LogsPage: React.FC = () => {
  const { logs } = useLogStore();
  const [searchText, setSearchText] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [detailItem, setDetailItem] = useState<OperationLog | null>(null);

  const filtered = useMemo(() => {
    return logs.filter(l => {
      if (searchText && !l.target.includes(searchText) && !l.operator.includes(searchText) && !l.detail.includes(searchText)) return false;
      if (moduleFilter && l.module !== moduleFilter) return false;
      if (actionFilter && l.action !== actionFilter) return false;
      return true;
    });
  }, [logs, searchText, moduleFilter, actionFilter]);

  const columns: ColumnsType<OperationLog> = [
    { title: '编号', dataIndex: 'id', width: 100 },
    { title: '操作人', dataIndex: 'operator', width: 80 },
    {
      title: '模块', dataIndex: 'module', width: 100,
      render: (v: string) => <Tag color={moduleColor[v]}>{v}</Tag>,
    },
    {
      title: '操作', dataIndex: 'action', width: 70,
      render: (v: string) => <Tag color={actionColor[v]}>{v}</Tag>,
    },
    { title: '操作对象', dataIndex: 'target', width: 130 },
    { title: '详情', dataIndex: 'detail', ellipsis: true },
    { title: '时间', dataIndex: 'time', width: 160 },
    { title: 'IP', dataIndex: 'ip', width: 130 },
    {
      title: '', key: 'actions', width: 60, fixed: 'right' as const,
      render: (_, record) => (
        <EyeOutlined style={{ cursor: 'pointer', color: '#1677ff' }} onClick={() => setDetailItem(record)} />
      ),
    },
  ];

  return (
    <div>
      <h2 className="page-title">操作日志</h2>
      <div className="toolbar">
        <div className="toolbar-left" />
        <div className="toolbar-right">
          <Select allowClear placeholder="模块筛选" style={{ width: 120 }} value={moduleFilter || undefined} onChange={v => setModuleFilter(v || '')}>
            {['档案管理','借阅管理','库房管理','基础配置','审批管理'].map(v => <Option key={v} value={v}>{v}</Option>)}
          </Select>
          <Select allowClear placeholder="操作筛选" style={{ width: 100 }} value={actionFilter || undefined} onChange={v => setActionFilter(v || '')}>
            {['新增','编辑','删除','审批','归还'].map(v => <Option key={v} value={v}>{v}</Option>)}
          </Select>
          <Input placeholder="搜索..." prefix={<SearchOutlined />}
            value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 200 }} allowClear />
        </div>
      </div>
      <Table columns={columns} dataSource={filtered} rowKey="id" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 12, showTotal: t => `共 ${t} 条` }} size="middle" />

      <Drawer title="日志详情" open={!!detailItem} onClose={() => setDetailItem(null)} width={500}>
        {detailItem && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="编号">{detailItem.id}</Descriptions.Item>
            <Descriptions.Item label="操作人">{detailItem.operator}</Descriptions.Item>
            <Descriptions.Item label="模块"><Tag color={moduleColor[detailItem.module]}>{detailItem.module}</Tag></Descriptions.Item>
            <Descriptions.Item label="操作"><Tag color={actionColor[detailItem.action]}>{detailItem.action}</Tag></Descriptions.Item>
            <Descriptions.Item label="操作对象">{detailItem.target}</Descriptions.Item>
            <Descriptions.Item label="详情">{detailItem.detail}</Descriptions.Item>
            <Descriptions.Item label="时间">{detailItem.time}</Descriptions.Item>
            <Descriptions.Item label="IP">{detailItem.ip}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default LogsPage;

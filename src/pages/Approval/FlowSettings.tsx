import React, { useState, useMemo } from 'react';
import {
  Table, Button, Tag, Space, Drawer, Form, Input, Select,
  Radio, Switch, message, Popconfirm, Divider,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useConfigStore } from '@/store/useConfigStore';
import type { ApprovalFlow, ApprovalStepDef, ApprovalType } from '@/types/approval';
import type { Category } from '@/types/config';

const { Option } = Select;

const FlowSettings: React.FC = () => {
  const store = useApprovalStore();
  const configStore = useConfigStore();
  const { flows, addFlow, updateFlow, deleteFlow } = store;
  const categories = (configStore.categories as Category[]).filter(c => c.level === 1);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();
  const [steps, setSteps] = useState<ApprovalStepDef[]>([]);
  const [typeFilter, setTypeFilter] = useState<ApprovalType | ''>('');

  const approvers = ['张立', '李芳', '王强', '赵刚', '孙丽', '周明', '陈敏'];

  const typeLabel: Record<string, { color: string; text: string }> = {
    add: { color: 'green', text: '档案增加' },
    borrow: { color: 'blue', text: '借阅审核' },
  };

  const filteredFlows = useMemo(() => {
    if (!typeFilter) return flows;
    return flows.filter(f => (f.type || 'borrow') === typeFilter);
  }, [flows, typeFilter]);

  const columns: ColumnsType<ApprovalFlow> = [
    {
      title: '流程类型', dataIndex: 'type', width: 100,
      render: (v: ApprovalType) => {
        const t = typeLabel[v] || typeLabel.borrow;
        return <Tag color={t.color}>{t.text}</Tag>;
      },
    },
    { title: '流程名称', dataIndex: 'name', width: 180 },
    { title: '描述', dataIndex: 'desc', width: 250, ellipsis: true },
    {
      title: '适用类目', dataIndex: 'categories', width: 180,
      render: (cats: string[]) => cats.map(c => <Tag key={c} color="blue">{c}</Tag>),
    },
    {
      title: '审批流程', key: 'workflow', width: 200,
      render: (_, r) => (
        <Space size={4} wrap>
          {r.steps.map((s, i) => (
            <Tag key={i} color={s.mode === 'joint' ? 'orange' : 'blue'}>
              {i + 1}.{s.name}({s.mode === 'joint' ? '会' : '单'})
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '抄送人', dataIndex: 'cc', width: 150, ellipsis: true,
      render: (cc: string[]) => cc?.length ? cc.join('、') : <span style={{ color: '#ccc' }}>无</span>,
    },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (v: string, record: ApprovalFlow) => (
        <Switch
          checked={v === '启用'}
          onChange={(checked) => {
            updateFlow(record.id, { status: checked ? '启用' : '停用' });
            message.success(checked ? '已启用' : '已停用');
          }}
          checkedChildren="启用" unCheckedChildren="停用"
        />
      ),
    },
    { title: '创建时间', dataIndex: 'createTime', width: 150 },
    {
      title: '操作', key: 'actions', width: 150, fixed: 'right' as const,
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={() => {
              setEditingId(record.id);
              form.setFieldsValue({ ...record, type: record.type || 'borrow' });
              setSteps([...record.steps]);
              setDrawerOpen(true);
            }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={() => { deleteFlow(record.id); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const addStep = () => {
    setSteps([...steps, {
      level: steps.length + 1,
      name: '',
      mode: 'single',
      approvers: [],
    }]);
  };

  const updateStep = (idx: number, field: string, value: any) => {
    const newSteps = [...steps];
    (newSteps[idx] as any)[field] = value;
    if (field === 'level') {
      newSteps.sort((a, b) => a.level - b.level);
    }
    setSteps(newSteps);
  };

  const removeStep = (idx: number) => {
    setSteps(steps.filter((_, i) => i !== idx).map((s, i) => ({ ...s, level: i + 1 })));
  };

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      if (steps.length === 0) { message.warning('请至少添加一个审批步骤'); return; }
      for (const s of steps) {
        if (!s.name.trim()) { message.warning('请填写每个步骤的名称'); return; }
        if (s.approvers.length === 0) { message.warning('请为每个步骤选择审批人'); return; }
      }
      const data = { ...values, steps: [...steps] };
      if (editingId) {
        updateFlow(editingId, data);
        message.success('更新成功');
      } else {
        const id = `FLOW-${String(store.nextFlow).padStart(3, '0')}`;
        addFlow({
          ...data, id, status: '启用',
          creator: '管理员',
          createTime: new Date().toLocaleString('zh-CN'),
          updateTime: new Date().toLocaleString('zh-CN'),
        } as ApprovalFlow);
        message.success('创建成功');
      }
      setDrawerOpen(false); form.resetFields(); setSteps([]); setEditingId(null);
    });
  };

  return (
    <div>
      <div className="toolbar">
        <div style={{ display: 'flex', gap: 8 }}>
          <Button type="primary" icon={<PlusOutlined />}
            onClick={() => { setEditingId(null); form.resetFields(); setSteps([]); setDrawerOpen(true); }}>
            新建审批流程
          </Button>
          <Select
            allowClear placeholder="流程类型" style={{ width: 120 }}
            value={typeFilter || undefined}
            onChange={(v) => setTypeFilter(v || '')}
          >
            <Option value="add">档案增加</Option>
            <Option value="borrow">借阅审核</Option>
          </Select>
        </div>
      </div>

      <Table columns={columns} dataSource={filteredFlows} rowKey="id" scroll={{ x: 'max-content' }}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} size="middle" />

      <Drawer
        title={editingId ? '编辑审批流程' : '新建审批流程'}
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); form.resetFields(); setSteps([]); setEditingId(null); }}
        width={650}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="流程名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="type" label="流程类型" rules={[{ required: true }]} initialValue="borrow">
            <Radio.Group>
              <Radio.Button value="add">档案增加</Radio.Button>
              <Radio.Button value="borrow">借阅审核</Radio.Button>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="desc" label="描述"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="categories" label="适用类目" rules={[{ required: true }]}>
            <Select mode="multiple" placeholder="选择适用的一级类目">
              {categories.map(c => <Option key={c.name} value={c.name}>{c.name}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="cc" label="抄送人">
            <Select mode="multiple" placeholder="选择抄送人（选填）">
              {approvers.map(a => <Option key={a} value={a}>{a}</Option>)}
            </Select>
          </Form.Item>
        </Form>

        <Divider>审批步骤</Divider>
        {steps.map((step, idx) => (
          <div key={idx} style={{ marginBottom: 16, padding: 12, background: '#fafafa', borderRadius: 8, position: 'relative' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>第 {step.level} 级</span>
              <Input
                placeholder="步骤名称"
                value={step.name}
                onChange={(e) => updateStep(idx, 'name', e.target.value)}
                style={{ width: 180 }}
              />
              <Radio.Group value={step.mode} onChange={(e) => updateStep(idx, 'mode', e.target.value)} size="small">
                <Radio.Button value="single">单审（任一人通过）</Radio.Button>
                <Radio.Button value="joint">会审（全部通过）</Radio.Button>
              </Radio.Group>
              <Select
                mode="multiple"
                placeholder="选择审批人"
                value={step.approvers}
                onChange={(v) => updateStep(idx, 'approvers', v)}
                style={{ minWidth: 200, flex: 1 }}
              >
                {approvers.map(a => <Option key={a} value={a}>{a}</Option>)}
              </Select>
              <Button type="link" danger icon={<MinusCircleOutlined />} onClick={() => removeStep(idx)} />
            </div>
          </div>
        ))}
        <Button type="dashed" onClick={addStep} block icon={<PlusOutlined />} style={{ marginBottom: 16 }}>
          添加审批步骤
        </Button>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => { setDrawerOpen(false); form.resetFields(); setSteps([]); setEditingId(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>
    </div>
  );
};

export default FlowSettings;

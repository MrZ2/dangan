import React, { useState } from 'react';
import { Table, Button, Tag, Space, Drawer, Form, Input, Select, InputNumber, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { InboundOrder, OutboundOrder, ShelvingOrder, UnshelvingOrder, CompactShelf, TempHumidity, AccessLog } from '@/types/warehouse';

const { Option } = Select;

type WHType = 'inbound' | 'outbound' | 'shelving' | 'unshelving' | 'compact' | 'temp' | 'access';

interface Props { type: WHType; title: string; }

const WarehouseList: React.FC<Props> = ({ type, title }) => {
  const store = useWarehouseStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [form] = Form.useForm();

  const getConfig = () => {
    switch (type) {
      case 'inbound': return {
        data: store.inboundOrders, addFn: store.addInboundOrder, updateFn: store.updateInboundOrder, deleteFn: store.deleteInboundOrder,
        columns: [
          { title: '流水号', dataIndex: 'sn', width: 130 },
          { title: '入库单号', dataIndex: 'code', width: 130 },
          { title: '档案盒编号', dataIndex: 'boxCode', width: 140 },
          { title: '条码', dataIndex: 'barcode', width: 120 },
          { title: '全宗', dataIndex: 'fondsName', width: 100 },
          { title: '起止案卷', key:'range', width:180, render:(_:any,r:InboundOrder)=>`${r.startCase} ~ ${r.endCase}` },
          { title: '操作人', dataIndex: 'operator', width: 80 },
          { title: '入库时间', dataIndex: 'inTime', width: 150 },
          { title: '库房', dataIndex: 'wh', width: 120 },
          { title: '位置', dataIndex: 'loc', width: 130 },
          { title: '状态', dataIndex:'status', width:80, render:(v:string)=><Tag color="green">{v}</Tag> },
        ] as ColumnsType<any>, rowKey:'sn',
        fields: [
          { name:'code', label:'入库单号', required:true }, { name:'boxCode', label:'档案盒编号' },
          { name:'barcode', label:'条码' }, { name:'fondsName', label:'全宗' },
          { name:'startCase', label:'起始案卷' }, { name:'endCase', label:'结束案卷' },
          { name:'operator', label:'操作人' }, { name:'inTime', label:'入库时间' },
          { name:'wh', label:'库房' }, { name:'loc', label:'位置' },
        ],
      };
      case 'outbound': return {
        data: store.outboundOrders, addFn: store.addOutboundOrder, updateFn: store.updateOutboundOrder, deleteFn: store.deleteOutboundOrder,
        columns: [
          { title:'出库单号', dataIndex:'code', width:130 },
          { title:'关联借阅单', dataIndex:'borrowId', width:130 },
          { title:'档案盒编号', dataIndex:'boxCode', width:140 },
          { title:'数量', dataIndex:'count', width:80, align:'center' as const },
          { title:'操作人', dataIndex:'operator', width:80 },
          { title:'出库时间', dataIndex:'time', width:150 },
          { title:'用途', dataIndex:'purpose', width:130 },
          { title:'状态', dataIndex:'status', width:80, render:(v:string)=><Tag color="green">{v}</Tag> },
        ] as ColumnsType<any>, rowKey:'code',
        fields: [
          { name:'code', label:'出库单号', required:true }, { name:'borrowId', label:'关联借阅单' },
          { name:'boxCode', label:'档案盒编号' }, { name:'count', label:'数量', type:'number' },
          { name:'operator', label:'操作人' }, { name:'time', label:'出库时间' },
          { name:'purpose', label:'用途' }, { name:'status', label:'状态', type:'select', opts:['已完成','处理中'] },
        ],
      };
      case 'shelving': return {
        data: store.shelvingOrders, addFn: store.addShelvingOrder, updateFn: store.updateShelvingOrder, deleteFn: store.deleteShelvingOrder,
        columns: [
          { title:'上架单号', dataIndex:'code', width:130 },
          { title:'档案盒编号', dataIndex:'boxCode', width:140 },
          { title:'原位置', dataIndex:'fromLoc', width:140 },
          { title:'目标位置', dataIndex:'toLoc', width:140 },
          { title:'操作人', dataIndex:'operator', width:80 },
          { title:'上架时间', dataIndex:'time', width:150 },
        ] as ColumnsType<any>, rowKey:'code',
        fields: [
          { name:'code', label:'上架单号', required:true }, { name:'boxCode', label:'档案盒编号' },
          { name:'fromLoc', label:'原位置' }, { name:'toLoc', label:'目标位置' },
          { name:'operator', label:'操作人' }, { name:'time', label:'上架时间' },
        ],
      };
      case 'unshelving': return {
        data: store.unshelvingOrders, addFn: store.addUnshelvingOrder, updateFn: store.updateUnshelvingOrder, deleteFn: store.deleteUnshelvingOrder,
        columns: [
          { title:'下架单号', dataIndex:'code', width:130 },
          { title:'档案盒编号', dataIndex:'boxCode', width:140 },
          { title:'当前位置', dataIndex:'loc', width:140 },
          { title:'下架原因', dataIndex:'reason', width:130 },
          { title:'操作人', dataIndex:'operator', width:80 },
          { title:'下架时间', dataIndex:'time', width:150 },
        ] as ColumnsType<any>, rowKey:'code',
        fields: [
          { name:'code', label:'下架单号', required:true }, { name:'boxCode', label:'档案盒编号' },
          { name:'loc', label:'当前位置' }, { name:'reason', label:'下架原因' },
          { name:'operator', label:'操作人' }, { name:'time', label:'下架时间' },
        ],
      };
      case 'compact': return {
        data: store.compactShelves, addFn: store.addCompactShelf, updateFn: store.updateCompactShelf, deleteFn: store.deleteCompactShelf,
        columns: [
          { title:'柜编号', dataIndex:'code', width:120 },
          { title:'所属库房', dataIndex:'wh', width:140 },
          { title:'位置', dataIndex:'loc', width:80 },
          { title:'规格', dataIndex:'spec', width:120 },
          { title:'总容量', dataIndex:'cap', width:80, align:'right' as const },
          { title:'已用', dataIndex:'used', width:80, align:'right' as const },
          { title:'利用率', key:'rate', width:80, align:'right' as const,
            render:(_:any,r:CompactShelf)=>{
              const rate=Math.round((r.used/r.cap)*100);
              return <span style={{color:rate>=90?'#ff4d4f':rate>=70?'#fa8c16':'#52c41a',fontWeight:500}}>{rate}%</span>;
            }},
        ] as ColumnsType<any>, rowKey:'code',
        fields: [
          { name:'code', label:'柜编号', required:true }, { name:'wh', label:'所属库房' },
          { name:'loc', label:'位置' }, { name:'spec', label:'规格' },
          { name:'cap', label:'总容量', type:'number' }, { name:'used', label:'已用', type:'number' },
        ],
      };
      case 'temp': return {
        data: store.tempHumidity, addFn: store.addTempHumidity, updateFn: store.updateTempHumidity, deleteFn: store.deleteTempHumidity,
        columns: [
          { title:'记录时间', dataIndex:'time', width:150 },
          { title:'库房', dataIndex:'wh', width:140 },
          { title:'温度(℃)', dataIndex:'temp', width:90, align:'right' as const },
          { title:'湿度(%)', dataIndex:'hum', width:90, align:'right' as const },
          { title:'状态', dataIndex:'status', width:80,
            render:(v:string)=><Tag color={v==='正常'?'green':v==='偏高'?'orange':'blue'}>{v}</Tag> },
          { title:'记录人', dataIndex:'recorder', width:80 },
        ] as ColumnsType<any>, rowKey:'time',
        fields: [
          { name:'time', label:'记录时间', required:true }, { name:'wh', label:'库房' },
          { name:'temp', label:'温度(℃)', type:'number' }, { name:'hum', label:'湿度(%)', type:'number' },
          { name:'status', label:'状态', type:'select', opts:['正常','偏高','偏低'] }, { name:'recorder', label:'记录人' },
        ],
      };
      case 'access': return {
        data: store.accessLogs, addFn: store.addAccessLog, updateFn: store.updateAccessLog, deleteFn: store.deleteAccessLog,
        columns: [
          { title:'登记时间', dataIndex:'time', width:150 },
          { title:'人员', dataIndex:'person', width:80 },
          { title:'部门', dataIndex:'dept', width:120 },
          { title:'类型', dataIndex:'type', width:80,
            render:(v:string)=><Tag color={v==='进入'?'green':'red'}>{v}</Tag> },
          { title:'事由', dataIndex:'reason', width:160 },
          { title:'目标库房', dataIndex:'wh', width:140 },
          { title:'状态', dataIndex:'status', width:80,
            render:(v:string)=><Tag color={v==='库房中'?'orange':'default'}>{v}</Tag> },
        ] as ColumnsType<any>, rowKey:'time',
        fields: [
          { name:'time', label:'登记时间', required:true }, { name:'person', label:'人员' },
          { name:'dept', label:'部门' }, { name:'type', label:'类型', type:'select', opts:['进入','离开'] },
          { name:'reason', label:'事由' }, { name:'wh', label:'目标库房' },
          { name:'status', label:'状态', type:'select', opts:['已离开','库房中'] },
        ],
      };
    }
  };

  const config = getConfig()!;

  const columnsWithActions: ColumnsType<any> = [
    ...config.columns,
    {
      title:'操作', key:'actions', width:180, fixed:'right' as const,
      render:(_:any, _record:any, index:number)=>(
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={()=>{ setEditingIdx(index); form.setFieldsValue(_record); setDrawerOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={()=>{ setEditingIdx(index); form.setFieldsValue(_record); setDrawerOpen(true); }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={()=>{ config.deleteFn(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      if (editingIdx !== null) {
        config.updateFn(editingIdx, values);
        message.success('更新成功');
      } else {
        config.addFn(values);
        message.success('添加成功');
      }
      setDrawerOpen(false); form.resetFields(); setEditingIdx(null);
    });
  };

  return (
    <div>
      <h2 className="page-title">{title}</h2>
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={()=>{ setEditingIdx(null); form.resetFields(); setDrawerOpen(true); }}>新建</Button>
        </div>
      </div>
      <Table columns={columnsWithActions} dataSource={config.data} rowKey={config.rowKey}
        scroll={{ x:'max-content' }} pagination={{ pageSize:10, showTotal:(t)=>`共 ${t} 条` }} size="middle" />

      <Drawer title={editingIdx !== null ? '编辑/详情' : '新建'} open={drawerOpen}
        onClose={()=>{ setDrawerOpen(false); form.resetFields(); setEditingIdx(null); }} width={550}>
        <Form form={form} layout="vertical">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 16px' }}>
            {(config.fields || []).map((f: any) => (
              <Form.Item key={f.name} name={f.name} label={f.label} rules={f.required?[{required:true}]:[]}>
                {f.type==='number' ? <InputNumber style={{width:'100%'}} /> :
                 f.type==='select' ? <Select>{(f.opts||[]).map((o:string)=><Option key={o} value={o}>{o}</Option>)}</Select> :
                 <Input />}
              </Form.Item>
            ))}
          </div>
        </Form>
        <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:24, paddingTop:16, borderTop:'1px solid #f0f0f0' }}>
          <Button onClick={()=>{ setDrawerOpen(false); form.resetFields(); setEditingIdx(null); }}>取消</Button>
          <Button type="primary" onClick={handleSave}>保存</Button>
        </div>
      </Drawer>
    </div>
  );
};

export default WarehouseList;

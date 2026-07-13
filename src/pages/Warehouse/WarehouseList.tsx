import React, { useState } from 'react';
import { Table, Button, Tag, Space, Drawer, Form, Input, Select, InputNumber, DatePicker, Descriptions, message, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useWarehouseStore } from '@/store/useWarehouseStore';
import type { InboundOrder, OutboundOrder, ShelvingOrder, UnshelvingOrder, CompactShelf, TempHumidity, AccessLog } from '@/types/warehouse';

const { Option } = Select;

type WHType = 'inbound' | 'outbound' | 'shelving' | 'unshelving' | 'compact' | 'temp' | 'access';

interface Props { type: WHType; title: string; }

const WarehouseList: React.FC<Props> = ({ type, title }) => {
  const store = useWarehouseStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<any>(null);
  const [form] = Form.useForm();

  const getConfig = () => {
    switch (type) {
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
      case 'temp': return {
        data: store.tempHumidity, addFn: store.addTempHumidity, updateFn: store.updateTempHumidity, deleteFn: store.deleteTempHumidity,
        columns: [
          { title:'记录时间', dataIndex:'time', width:150 },
          { title:'库房', dataIndex:'wh', width:140 },
          { title:'温度(℃)', dataIndex:'temp', width:90, align:'right' as const },
          { title:'湿度(%)', dataIndex:'hum', width:90, align:'right' as const },
          { title:'记录人', dataIndex:'recorder', width:80 },
        ] as ColumnsType<any>, rowKey:'time',
        fields: [
          { name:'time', label:'记录时间', required:true }, { name:'wh', label:'库房' },
          { name:'temp', label:'温度(℃)', type:'number' }, { name:'hum', label:'湿度(%)', type:'number' },
          { name:'recorder', label:'记录人' },
        ],
      };
      case 'access': return {
        data: store.accessLogs, addFn: store.addAccessLog, updateFn: store.updateAccessLog, deleteFn: store.deleteAccessLog,
        columns: [
          { title:'申请人', dataIndex:'applicant', width:80 },
          { title:'所属部门', dataIndex:'dept', width:120 },
          { title:'类型', dataIndex:'type', width:80,
            render:(v:string)=><Tag color={v==='进入'?'green':'red'}>{v}</Tag> },
          { title:'申请时间', dataIndex:'applyTime', width:140,
            render:(v:string)=> v ? v.substring(0,16) : '-' },
          { title:'案库', dataIndex:'wh', width:140 },
          { title:'事由', dataIndex:'reason', width:200, ellipsis:true },
        ] as ColumnsType<any>, rowKey:'applicant',
        fields: [
          { name:'applicant', label:'申请人', required:true, type:'select', opts:['张立','李芳','王强','赵刚','孙丽','周明','陈敏'] },
          { name:'dept', label:'所属部门', required:true, type:'select', opts:['档案管理部','财务部','人力资源部','工程管理部','采购部','品牌部'] },
          { name:'type', label:'类型', required:true, type:'select', opts:['进入','离开'] },
          { name:'applyTime', label:'申请时间', type:'datetime' },
          { name:'wh', label:'案库', type:'select', opts:['主档案库房','备用档案库房','财务档案专用库房','科技档案库房','历史档案库房'] },
          { name:'reason', label:'事由', type:'textarea' },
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
            onClick={()=>{ setDetailItem(_record); setDetailOpen(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />}
            onClick={()=>{
              setEditingIdx(index);
              const vals = { ..._record };
              // Convert date strings to dayjs for DatePicker
              (config.fields || []).forEach((f: any) => {
                if ((f.type === 'date' || f.type === 'datetime') && vals[f.name]) {
                  vals[f.name] = dayjs(vals[f.name]);
                }
              });
              form.setFieldsValue(vals);
              setDrawerOpen(true);
            }}>编辑</Button>
          <Popconfirm title="确定删除?" onConfirm={()=>{ config.deleteFn(index); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSave = () => {
    form.validateFields().then((values: any) => {
      const processed = { ...values };
      // Convert dayjs objects back to strings
      (config.fields || []).forEach((f: any) => {
        if ((f.type === 'date' || f.type === 'datetime') && processed[f.name]) {
          const fmt = f.type === 'datetime' ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD';
          processed[f.name] = dayjs(processed[f.name]).format(fmt);
        }
      });
      if (editingIdx !== null) {
        config.updateFn(editingIdx, processed);
        message.success('更新成功');
      } else {
        config.addFn(processed);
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
      <Table key={type} columns={columnsWithActions} dataSource={config.data} rowKey={config.rowKey}
        scroll={{ x:'max-content' }} pagination={{ pageSize:10, showTotal:(t)=>`共 ${t} 条` }} size="middle" />

      <Drawer title={editingIdx !== null ? '编辑' : '新建'} open={drawerOpen}
        onClose={()=>{ setDrawerOpen(false); form.resetFields(); setEditingIdx(null); }} width={550}>
        <Form form={form} layout="vertical">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 16px' }}>
            {(config.fields || []).map((f: any) => (
              <Form.Item key={f.name} name={f.name} label={f.label} rules={f.required?[{required:true}]:[]} style={f.type==='textarea'?{gridColumn:'span 2'}:{}}>
                {f.type==='number' ? <InputNumber style={{width:'100%'}} /> :
                 f.type==='select' ? <Select>{(f.opts||[]).map((o:string)=><Option key={o} value={o}>{o}</Option>)}</Select> :
                 f.type==='textarea' ? <Input.TextArea rows={3} /> :
                 f.type==='date' ? <DatePicker style={{width:'100%'}} /> :
                 f.type==='datetime' ? <DatePicker showTime format="YYYY-MM-DD HH:mm" style={{width:'100%'}} /> :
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

      {/* Detail Drawer - read only */}
      <Drawer title="详情" open={detailOpen}
        onClose={()=>{ setDetailOpen(false); setDetailItem(null); }} width={550}>
        {detailItem && (
          <Descriptions column={2} bordered size="small">
            {(config.fields || []).map((f: any) => (
              <Descriptions.Item key={f.name} label={f.label} span={f.type==='textarea'?2:1}>
                {f.type==='datetime' ? (detailItem[f.name] ? detailItem[f.name].substring(0,16) : '-') :
                 f.type==='date' ? (detailItem[f.name] ? detailItem[f.name].substring(0,10) : '-') :
                 detailItem[f.name] || '-'}
              </Descriptions.Item>
            ))}
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default WarehouseList;

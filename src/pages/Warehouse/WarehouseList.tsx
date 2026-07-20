import React, { useState, useMemo } from 'react';
import { Table, Button, Tag, Space, Drawer, Form, Input, Select, InputNumber, DatePicker, Descriptions, message, Popconfirm, Card, Row, Col, Statistic } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, DashboardOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useWarehouseStore } from '@/store/useWarehouseStore';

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

  // Temp/Humidity threshold constants
  const TEMP_MIN = 14;
  const TEMP_MAX = 24;
  const HUM_MIN = 45;
  const HUM_MAX = 60;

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

  // Temp/humidity statistics (only for temp type)
  const tempStats = useMemo(() => {
    if (type !== 'temp' || !config.data || config.data.length === 0) return null;
    const temps = config.data.map((d: any) => d.temp).filter(Boolean);
    const hums = config.data.map((d: any) => d.hum).filter(Boolean);
    const avgTemp = temps.length > 0 ? (temps.reduce((a: number, b: number) => a + b, 0) / temps.length).toFixed(1) : '-';
    const avgHum = hums.length > 0 ? (hums.reduce((a: number, b: number) => a + b, 0) / hums.length).toFixed(1) : '-';
    const maxTemp = temps.length > 0 ? Math.max(...temps) : 0;
    const minTemp = temps.length > 0 ? Math.min(...temps) : 0;
    const maxHum = hums.length > 0 ? Math.max(...hums) : 0;
    const minHum = hums.length > 0 ? Math.min(...hums) : 0;
    const abnormalCount = config.data.filter((d: any) =>
      d.temp < TEMP_MIN || d.temp > TEMP_MAX || d.hum < HUM_MIN || d.hum > HUM_MAX
    ).length;
    return { avgTemp, avgHum, maxTemp, minTemp, maxHum, minHum, abnormalCount, total: config.data.length };
  }, [type, config.data]);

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

  // For temp type, add threshold coloring to columns
  const finalColumns: ColumnsType<any> = useMemo(() => {
    if (type !== 'temp') return columnsWithActions;
    return columnsWithActions.map((col: any) => {
      if (col.dataIndex === 'temp') {
        return {
          ...col,
          render: (v: number) => {
            if (v < TEMP_MIN || v > TEMP_MAX) {
              return <Tag color="red" icon={<DashboardOutlined />}>{v}{'\u2103'} {'\u8d85\u6807'}</Tag>;
            }
            return <Tag color="green">{v}{'\u2103'}</Tag>;
          },
        };
      }
      if (col.dataIndex === 'hum') {
        return {
          ...col,
          render: (v: number) => {
            if (v < HUM_MIN || v > HUM_MAX) {
              return <Tag color="red" icon={<DashboardOutlined />}>{v}% {'\u8d85\u6807'}</Tag>;
            }
            return <Tag color="green">{v}%</Tag>;
          },
        };
      }
      return col;
    });
  }, [type, columnsWithActions]);

  return (
    <div>
      <h2 className="page-title">{title}</h2>

      {/* Temp/Humidity dashboard cards */}
      {type === 'temp' && tempStats && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={4}>
            <Card size="small">
              <Statistic title={'\u5e73\u5747\u6e29\u5ea6'} value={tempStats.avgTemp} suffix={'\u2103'}
                valueStyle={{ color: '#1677ff' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title={'\u5e73\u5747\u6e7f\u5ea6'} value={tempStats.avgHum} suffix="%"
                valueStyle={{ color: '#13c2c2' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title={'\u6e29\u5ea6\u8303\u56f4'} value={`${tempStats.minTemp}~${tempStats.maxTemp}`}
                suffix={'\u2103'} valueStyle={{ fontSize: 18 }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title={'\u6e7f\u5ea6\u8303\u56f4'} value={`${tempStats.minHum}~${tempStats.maxHum}`}
                suffix="%" valueStyle={{ fontSize: 18 }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic title={'\u5f02\u5e38\u8bb0\u5f55'} value={tempStats.abnormalCount}
                suffix={`/ ${tempStats.total}`}
                valueStyle={{ color: tempStats.abnormalCount > 0 ? '#ff4d4f' : '#52c41a' }} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 4 }}>{'\u6b63\u5e38\u8303\u56f4'}</div>
              <div style={{ fontSize: 12 }}>{`\u6e29\u5ea6: ${TEMP_MIN}~${TEMP_MAX}\u2103`}</div>
              <div style={{ fontSize: 12 }}>{`\u6e7f\u5ea6: ${HUM_MIN}~${HUM_MAX}%`}</div>
            </Card>
          </Col>
        </Row>
      )}
      <div className="toolbar">
        <div className="toolbar-left">
          <Button type="primary" icon={<PlusOutlined />}
            onClick={()=>{ setEditingIdx(null); form.resetFields(); setDrawerOpen(true); }}>新建</Button>
        </div>
      </div>
      <Table key={type} columns={finalColumns} dataSource={config.data} rowKey={config.rowKey}
        scroll={{ x:'max-content' }} pagination={{ pageSize:10, showTotal:(t)=>`\u5171 ${t} \u6761` }} size="middle"
        rowClassName={type === 'temp' ? (record: any) => {
          if (record.temp < TEMP_MIN || record.temp > TEMP_MAX || record.hum < HUM_MIN || record.hum > HUM_MAX) {
            return 'ant-table-row-warning';
          }
          return '';
        } : undefined}
      />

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

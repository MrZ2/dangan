# 档案管理系统 v3.0

基于 React + TypeScript + Ant Design 的企业级档案管理系统。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React 18 + TypeScript 5.6 |
| 构建 | Vite 6 |
| UI | Ant Design 5.29 |
| 路由 | React Router 6 (HashRouter) |
| 状态管理 | Zustand 5 (localStorage 持久化) |
| 日期 | dayjs |
| Excel | SheetJS (xlsx) |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本（输出为独立 index.html）
npm run build

# 预览构建结果
npm run preview

# 代码检查
npm run lint

# 代码格式化
npm run format
```

## 项目结构

```
src/
├── main.tsx              # 应用入口 (HashRouter + Antd ConfigProvider)
├── App.tsx               # 根组件
├── routes.tsx            # 路由定义
├── components/           # 通用组件
│   ├── Layout/           # 主布局 (侧边栏 + 顶栏 + 内容区)
│   ├── ErrorBoundary.tsx # 错误边界
│   └── FormFooter.tsx    # 表单底部按钮
├── pages/                # 业务页面
│   ├── Dashboard/        # 数据仪表盘
│   ├── Archives/         # 档案管理 (台账、批量导入)
│   ├── Receiving/        # 档案接收 (预归档、接收、组卷)
│   ├── Warehouse/        # 库房管理 (入库、出库、上架、下架等)
│   ├── Borrowing/        # 档案借阅
│   ├── Approval/         # 审批管理 (流程设置、我的待办、审批记录)
│   ├── Config/           # 系统配置 (全宗、密级、分类、角色)
│   └── Logs/             # 操作日志
├── store/                # Zustand 状态管理
├── types/                # TypeScript 类型定义
├── mock/data/            # Mock 初始数据
├── utils/                # 工具函数 (菜单配置、CRUD 工厂)
├── constants/            # 常量定义
└── styles/               # 全局样式
```

## 功能模块

1. **数据仪表盘** — 档案统计、图表展示
2. **档案管理** — 档案台账 CRUD、批量导入导出
3. **档案接收** — 预归档文件、接收建档、案卷分组
4. **库房管理** — 库房、档案盒、入库/出库/上架/下架单、密集架、温湿度、门禁
5. **档案借阅** — 借阅申请、审批、归还
6. **审批管理** — 流程配置、待办审批、审批记录
7. **系统配置** — 全宗、密级、分类、单位、部门、用户、角色管理
8. **操作日志** — 操作审计追溯

## 部署说明

构建产物为单一 HTML 文件（`index.html`），可直接在浏览器中打开使用，无需 Web 服务器。所有数据存储在浏览器 localStorage 中。

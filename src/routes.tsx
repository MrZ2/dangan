import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/Layout/MainLayout';
import Dashboard from '@/pages/Dashboard';
import PlaceholderPage from '@/components/PlaceholderPage';
import ArchiveLedger from '@/pages/Archives/Ledger';
import BatchUpload from '@/pages/Archives/BatchUpload';
import PreArchive from '@/pages/Receiving/PreArchive';
import ReceiveCreate from '@/pages/Receiving/ReceiveCreate';
import Grouping from '@/pages/Receiving/Grouping';
import WarehouseStorage from '@/pages/Warehouse/Storage';
import ArchiveBoxPage from '@/pages/Warehouse/ArchiveBox';
import WarehouseList from '@/pages/Warehouse/WarehouseList';
import ShelvingPage from '@/pages/Warehouse/ShelvingPage';
import CompactShelfPage from '@/pages/Warehouse/CompactShelfPage';
import UnshelvingPage from '@/pages/Warehouse/UnshelvingPage';
import OutboundPage from '@/pages/Warehouse/OutboundPage';
import InboundPage from '@/pages/Warehouse/InboundPage';
import BorrowingList from '@/pages/Borrowing/BorrowingList';
import ConfigList from '@/pages/Config/ConfigList';
import RoleManagement from '@/pages/Config/RoleManagement';
import FlowSettings from '@/pages/Approval/FlowSettings';
import ApprovalRecords from '@/pages/Approval/Records';
import MyPending from '@/pages/Approval/MyPending';
import LogsPage from '@/pages/Logs';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout><Navigate to="/dashboard" replace /></MainLayout>} />
      <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />

      {/* Archive pages */}
      <Route path="/archives/ledger" element={<MainLayout><ArchiveLedger /></MainLayout>} />
      <Route path="/archives/upload" element={<MainLayout><BatchUpload /></MainLayout>} />
      <Route path="/archives/pre" element={<MainLayout><PreArchive /></MainLayout>} />
      <Route path="/archives/create" element={<MainLayout><ReceiveCreate /></MainLayout>} />
      <Route path="/archives/group" element={<MainLayout><Grouping /></MainLayout>} />

      {/* Receiving pages */}
      <Route path="/receiving/pre" element={<MainLayout><PreArchive /></MainLayout>} />
      <Route path="/receiving/create" element={<MainLayout><ReceiveCreate /></MainLayout>} />
      <Route path="/receiving/group" element={<MainLayout><Grouping /></MainLayout>} />

      {/* Warehouse pages */}
      <Route path="/warehouse/storage" element={<MainLayout><WarehouseStorage /></MainLayout>} />
      <Route path="/warehouse/box" element={<MainLayout><ArchiveBoxPage /></MainLayout>} />
      <Route path="/warehouse/inbound" element={<MainLayout><InboundPage /></MainLayout>} />
      <Route path="/warehouse/outbound" element={<MainLayout><OutboundPage /></MainLayout>} />
      <Route path="/warehouse/shelving" element={<MainLayout><ShelvingPage /></MainLayout>} />
      <Route path="/warehouse/unshelving" element={<MainLayout><UnshelvingPage /></MainLayout>} />
      <Route path="/warehouse/compact" element={<MainLayout><CompactShelfPage /></MainLayout>} />
      <Route path="/warehouse/temp" element={<MainLayout><WarehouseList type="temp" title="温湿度登记" /></MainLayout>} />
      <Route path="/warehouse/access" element={<MainLayout><WarehouseList type="access" title="人员出入库登记" /></MainLayout>} />

      {/* Borrowing pages — now fully functional */}
      <Route path="/borrowing/apply" element={<MainLayout><BorrowingList type="apply" title="借阅申请" /></MainLayout>} />
      <Route path="/borrowing/return" element={<MainLayout><BorrowingList type="return" title="档案归还" /></MainLayout>} />

      {/* Config pages */}
      <Route path="/config/fonds" element={<MainLayout><ConfigList type="fonds" title="全宗管理" /></MainLayout>} />
      <Route path="/config/sec" element={<MainLayout><ConfigList type="sec" title="密级设置" /></MainLayout>} />
      <Route path="/config/cat" element={<MainLayout><ConfigList type="cat" title="类目管理" /></MainLayout>} />

      <Route path="/config/role" element={<MainLayout><RoleManagement /></MainLayout>} />

      {/* Approval pages */}
      <Route path="/approval" element={<MainLayout><Navigate to="/approval/flow" replace /></MainLayout>} />
      <Route path="/approval/flow" element={<MainLayout><FlowSettings /></MainLayout>} />
      <Route path="/approval/records" element={<MainLayout><ApprovalRecords /></MainLayout>} />
      <Route path="/approval/pending" element={<MainLayout><MyPending /></MainLayout>} />


      {/* Other placeholder pages */}
      <Route path="/logs" element={<MainLayout><LogsPage /></MainLayout>} />

      {/* Catch all */}
      <Route path="*" element={<MainLayout><PlaceholderPage title="404" description="页面不存在" /></MainLayout>} />
    </Routes>
  );
}

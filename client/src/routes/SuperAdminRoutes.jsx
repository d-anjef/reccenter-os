// client/src/routes/SuperAdminRoutes.jsx

import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute                 from './PrivateRoute'
import RoleRoute                    from './RoleRoute'
import DashboardShell               from '../components/layout/DashboardShell'
import SuperAdminDashboard          from '../features/superadmin/pages/SuperAdminDashboard'
import CentersListPage              from '../features/superadmin/pages/CenterListPage'
import CenterDetailPage             from '../features/superadmin/pages/CenterDetailPage'
import AuditLogsPage                from '../features/superadmin/pages/AuditLogsPage'
import UpgradeRequestsPage          from '../features/superadmin/pages/UpgradeRequestsPage'

// Wrapper that renders DashboardShell around routed pages
const ShellLayout = () => (
  <DashboardShell>
    <Routes>
      <Route index                     element={<Navigate to="overview" replace />} />
      <Route path="overview"           element={<SuperAdminDashboard />} />
      <Route path="dashboard"          element={<Navigate to="/admin/overview" replace />} />
      <Route path="centers"            element={<CentersListPage />} />
      <Route path="centers/:centerId"  element={<CenterDetailPage />} />
      <Route path="audit-logs"         element={<AuditLogsPage />} />
      <Route path="upgrade-requests"   element={<UpgradeRequestsPage />} />
      <Route path="*"                  element={<Navigate to="/admin/overview" replace />} />
    </Routes>
  </DashboardShell>
)

const SuperAdminRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['superadmin']} />}>
        <Route path="/*" element={<ShellLayout />} />
      </Route>
    </Route>
  </Routes>
)

export default SuperAdminRoutes
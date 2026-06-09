// client/src/routes/SuperAdminRoutes.jsx

import { Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute        from './PrivateRoute'
import RoleRoute           from './RoleRoute'
import SuperAdminDashboard from '../features/superadmin/pages/SuperAdminDashboard'
import CentersListPage     from '../features/superadmin/pages/CenterListPage'
import CenterDetailPage    from '../features/superadmin/pages/CenterDetailPage'
import UsersListPage       from '../features/superadmin/pages/UsersListPage'
import OwnersListPage      from '../features/superadmin/pages/OwnersListPage'
import AuditLogsPage       from '../features/superadmin/pages/AuditLogsPage'
import UpgradeRequestsPage from '../features/superadmin/pages/UpgradeRequestsPage'
import ImpersonatePage     from '../features/superadmin/pages/ImpersonatePage'
import RevenueDashboard      from '../features/superadmin/pages/RevenueDashboard'
import SubscriptionAnalytics from '../features/superadmin/pages/SubscriptionAnalytics'
import BroadcastPage         from '../features/superadmin/pages/BroadcastPage'

const SuperAdminRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['superadmin']} />}>
        <Route index                       element={<Navigate to="overview" replace />} />
        <Route path="overview"             element={<SuperAdminDashboard />} />
        <Route path="dashboard"            element={<Navigate to="/admin/overview" replace />} />
        <Route path="centers"              element={<CentersListPage />} />
        <Route path="centers/:centerId"    element={<CenterDetailPage />} />
        <Route path="users"                element={<UsersListPage />} />
        <Route path="owners"               element={<OwnersListPage />} />
        <Route path="upgrade-requests"     element={<UpgradeRequestsPage />} />
        <Route path="audit-logs"           element={<AuditLogsPage />} />
        <Route path="impersonate"          element={<ImpersonatePage />} />
        <Route path="revenue"          element={<RevenueDashboard />} />
        <Route path="subscriptions"    element={<SubscriptionAnalytics />} />
        <Route path="broadcast"        element={<BroadcastPage />} />
        <Route path="*"                    element={<Navigate to="/admin/overview" replace />} />
      </Route>
    </Route>
  </Routes>
)

export default SuperAdminRoutes
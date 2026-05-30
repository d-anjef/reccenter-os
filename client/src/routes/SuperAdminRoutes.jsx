import { Routes, Route }  from 'react-router-dom'
import PrivateRoute        from './PrivateRoute'
import RoleRoute           from './RoleRoute'
import SuperAdminDashboard from '../features/dashboard/pages/SuperAdminDashboard'
import ManageCenters       from '../features/center/pages/ManageCenters'

const SuperAdminRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['superadmin']} />}>
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="centers"   element={<ManageCenters />} />
      </Route>
    </Route>
  </Routes>
)

export default SuperAdminRoutes
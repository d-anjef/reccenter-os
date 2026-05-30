import { Routes, Route }  from 'react-router-dom'
import PrivateRoute        from './PrivateRoute'
import RoleRoute           from './RoleRoute'
import StaffDashboard      from '../features/dashboard/pages/StaffDashboard'
import AttendancePage      from '../features/attendance/pages/AttendancePage'
import ProfilePage         from '../features/user/pages/ProfilePage'

const StaffRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['staff']} />}>
        <Route path="dashboard"  element={<StaffDashboard />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="profile"    element={<ProfilePage />} />
      </Route>
    </Route>
  </Routes>
)

export default StaffRoutes
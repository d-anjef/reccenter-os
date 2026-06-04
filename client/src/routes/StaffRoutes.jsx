import { Routes, Route } from 'react-router-dom'
import PrivateRoute      from './PrivateRoute'
import RoleRoute         from './RoleRoute'
import StaffDashboard    from '../features/staff/pages/StaffDashboard'
import TodaysBookings    from '../features/staff/pages/TodaysBookings'
import QRScannerPage     from '../features/staff/pages/QRScannerPage'
import ManualCheckIn     from '../features/staff/pages/ManualCheckIn'
import PendingCashPage   from '../features/staff/pages/PendingCashPage'
import PendingApprovalsPage from '../features/staff/pages/PendingApprovalsPage'
import MembersListPage   from '../features/staff/pages/MembersListPage'
import ProfilePage       from '../features/user/pages/ProfilePage'
import OwnersEvents      from '../features/event/pages/OwnersEvents'

const StaffRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['staff']} />}>
        <Route path="dashboard"   element={<StaffDashboard />} />
        <Route path="today"       element={<TodaysBookings />} />
        <Route path="scanner"     element={<QRScannerPage />} />
        <Route path="check-in"    element={<ManualCheckIn />} />
        <Route path="pending-cash" element={<PendingCashPage />} />
        <Route path="approvals"   element={<PendingApprovalsPage />} />
        <Route path="members"     element={<MembersListPage />} />
        <Route path="profile"     element={<ProfilePage />} />
        <Route path="events"      element={<OwnersEvents />} />
      </Route>
    </Route>
  </Routes>
)

export default StaffRoutes
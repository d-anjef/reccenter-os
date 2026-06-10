import { Routes, Route }    from 'react-router-dom'
import PrivateRoute         from './PrivateRoute'
import RoleRoute            from './RoleRoute'

// ── Dashboard & Bookings ──
import StaffDashboard       from '../features/staff/pages/StaffDashboard'
import TodaysBookings       from '../features/staff/pages/TodaysBookings'
import TodayCheckins        from '../features/staff/pages/TodayCheckins'

// ── Check-in ──
import QRScannerPage        from '../features/staff/pages/QRScannerPage'
import ManualCheckIn        from '../features/staff/pages/ManualCheckIn'
import WalkInBooking        from '../features/staff/pages/WalkInBooking'

// ── Manage ──
import PendingCashPage      from '../features/staff/pages/PendingCashPage'
import BankTransfersPage    from '../features/staff/pages/BankTransfersPage'
import PendingApprovalsPage from '../features/staff/pages/PendingApprovalsPage'
import MembersListPage      from '../features/staff/pages/MembersListPage'
import StaffEvents          from '../features/staff/pages/StaffEvents'

// ── Account ──
import StaffProfile         from '../features/staff/pages/StaffProfile'

// Payments
import PendingPaymentsPage from '../features/staff/pages/PendingPaymentsPage'



const StaffRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['staff']} />}>

        {/* Dashboard */}
        <Route path="dashboard"      element={<StaffDashboard />}     />

        {/* Bookings */}
        <Route path="today"          element={<TodaysBookings />}     />
        <Route path="checkins"       element={<TodayCheckins />}      />

        {/* Check-in flows */}
        <Route path="scanner"        element={<QRScannerPage />}      />
        <Route path="check-in"       element={<ManualCheckIn />}      />
        <Route path="walk-in"        element={<WalkInBooking />}      />

        {/* Manage */}
        <Route path="pending-cash"   element={<PendingCashPage />}    />
        <Route path="bank-transfers" element={<BankTransfersPage />}  />
        <Route path="approvals"      element={<PendingApprovalsPage />} />
        <Route path="members"        element={<MembersListPage />}    />
        <Route path="events"         element={<StaffEvents />}        />
        <Route path="pending-payments" element={<PendingPaymentsPage />} />

        {/* Account */}
        <Route path="profile"        element={<StaffProfile />}       />

        

      </Route>
    </Route>
  </Routes>
)

export default StaffRoutes
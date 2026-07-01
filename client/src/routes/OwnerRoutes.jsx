import { Routes, Route }    from 'react-router-dom'
import PrivateRoute         from './PrivateRoute'
import RoleRoute            from './RoleRoute'
import OwnerDashboard       from '../features/dashboard/pages/OwnerDashboard'
import ManageFacilities     from '../features/facility/pages/ManageFacilities'
import ManagePlans          from '../features/membership/pages/ManagePlans'
import ManageUsers          from '../features/user/pages/ManageUsers'
import ManageTrainers       from '../features/trainer/pages/ManageTrainers'
import CenterSettings       from '../features/center/pages/CenterSettings'
import RevenueReport        from '../features/reports/pages/RevenueReport'
import UtilizationReport    from '../features/reports/pages/UtilizationReport'
import MemberReport         from '../features/reports/pages/MemberReport'
import AttendanceReport     from '../features/reports/pages/AttendanceReport'
import PaymentHistory       from '../features/payment/pages/PaymentHistory'
import PendingApprovals     from '../features/user/pages/PendingApprovals'
import OwnerEvents          from '../features/event/pages/OwnersEvents'
import OwnerBilling         from '../features/billing/pages/OwnerBilling'
import BroadcastHistory     from '../features/broadcast/pages/BroadcastHistory'
import BroadcastPage        from '../features/broadcast/pages/BroadcastPage'
import OwnerBookingsHub      from '../features/owner/pages/OwnerBookingsHub'
import MemberBookingHistory  from '../features/owner/pages/MemberBookingHistory'

// Shared staff pages — reused for owner
import PendingPaymentsPage from '../features/staff/pages/PendingPaymentsPage'
import PendingCashPage     from '../features/staff/pages/PendingCashPage'
import BankTransfersPage   from '../features/staff/pages/BankTransfersPage'

const OwnerRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['owner']} />}>
        <Route path="dashboard"           element={<OwnerDashboard />}     />
        <Route path="facilities"          element={<ManageFacilities />}   />
        <Route path="plans"               element={<ManagePlans />}        />
        <Route path="members"             element={<ManageUsers />}        />
        <Route path="trainers"            element={<ManageTrainers />}     />
        <Route path="settings"            element={<CenterSettings />}     />
        <Route path="reports/revenue"     element={<RevenueReport />}      />
        <Route path="reports/utilization" element={<UtilizationReport />}  />
        <Route path="reports/members"     element={<MemberReport />}       />
        <Route path="reports/attendance"  element={<AttendanceReport />}   />
        <Route path="payments"            element={<PaymentHistory />}     />
        <Route path="approvals"           element={<PendingApprovals />}   />
        <Route path="events"              element={<OwnerEvents />}        />
        <Route path="billing"             element={<OwnerBilling />}       />
        <Route path="broadcasts"       element={<BroadcastHistory />} />
        <Route path="broadcasts/new"   element={<BroadcastPage />} />
        <Route path="bookings"           element={<OwnerBookingsHub />}      />
        <Route path="members/:memberId"  element={<MemberBookingHistory />}  />
        


        {/* Payment verification — reuses staff pages */}
        <Route path="pending-payments"    element={<PendingPaymentsPage />} />
        <Route path="pending-cash"        element={<PendingCashPage />}    />
        <Route path="bank-transfers"      element={<BankTransfersPage />}  />
      </Route>
    </Route>
  </Routes>
)

export default OwnerRoutes
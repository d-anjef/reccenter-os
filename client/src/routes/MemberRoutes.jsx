import { Routes, Route }  from 'react-router-dom'
import PrivateRoute        from './PrivateRoute'
import RoleRoute           from './RoleRoute'
import MemberDashboard     from '../features/dashboard/pages/MemberDashboard'
import BookingPage         from '../features/booking/pages/BookingPage'
import MyBookings          from '../features/booking/pages/MyBookings'
import MyMembership        from '../features/membership/pages/MyMembership'
import MembershipPlans     from '../features/membership/pages/MembershipPlans'
import PaymentHistory      from '../features/payment/pages/PaymentHistory'
import MyAttendance        from '../features/attendance/pages/MyAttendance'
import FacilitiesPage      from '../features/facility/pages/FacilitiesPage'
import FacilityDetail      from '../features/facility/pages/FacilityDetail'
import PaymentSuccess      from '../features/payment/pages/PaymentSuccess'
import PaymentFailed       from '../features/payment/pages/PaymentFailed'
import LoyaltyRewards      from '../features/booking/pages/LoyaltyRewards'
import BookingDetails      from '../features/booking/pages/BookingDetail'
import MemberProfile       from '../features/member/pages/MemberProfile'
import BankTransfer from '../features/payment/pages/BankTransfer'
import BankTransferPage from '../features/staff/pages/BankTransferPage'
import MyMemberships from '../features/membership/pages/MyMemberships'


const MemberRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['member']} />}>
        <Route path="dashboard"        element={<MemberDashboard />} />
        <Route path="facilities"       element={<FacilitiesPage />} />
        <Route path="facilities/:id"   element={<FacilityDetail />} />
        <Route path="book"             element={<BookingPage />} />
        <Route path="bookings"         element={<MyBookings />} />
        <Route path="bookings/:id"     element={<BookingDetails />} />
        <Route path="membership"       element={<MyMembership />} />
        <Route path="plans"            element={<MembershipPlans />} />
        <Route path="payments"         element={<PaymentHistory />} />
        <Route path="attendance"       element={<MyAttendance />} />
        <Route path="loyalty"          element={<LoyaltyRewards />} />
        <Route path="profile"          element={<MemberProfile />} />  {/* ← only one */}
        <Route path="payment/success"  element={<PaymentSuccess />} />
        <Route path="payment/failed"   element={<PaymentFailed />} />
        <Route path="payment/bank-transfer" element={<BankTransfer />} />
        <Route path="payment/bank-transfer/:id" element={<BankTransferPage/>} />
        <Route path="memberships" element={<MyMemberships />} />
      </Route>
    </Route>
  </Routes>
)

export default MemberRoutes
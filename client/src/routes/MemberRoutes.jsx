// client/src/routes/MemberRoutes.jsx

import { Routes, Route }   from 'react-router-dom'
import PrivateRoute        from './PrivateRoute'
import RoleRoute           from './RoleRoute'

// Dashboard
import MemberDashboard     from '../features/dashboard/pages/MemberDashboard'

// Facilities
import FacilitiesPage      from '../features/facility/pages/FacilitiesPage'
import FacilityDetail      from '../features/facility/pages/FacilityDetail'

// Booking
import BookingPage         from '../features/booking/pages/BookingPage'
import MyBookings          from '../features/booking/pages/MyBookings'
import BookingDetails      from '../features/booking/pages/BookingDetail'
import MyRecurringBookings from '../features/booking/pages/MyRecurringBookings'

// Membership
import MyMemberships       from '../features/membership/pages/MyMemberships'
import MembershipPlans     from '../features/membership/pages/MembershipPlans'

// Payment
import PaymentHistory      from '../features/payment/pages/PaymentHistory'
import PaymentSuccess      from '../features/payment/pages/PaymentSuccess'
import PaymentFailed       from '../features/payment/pages/PaymentFailed'
import BankTransferPayment from '../features/payment/pages/BankTransfer'
import EsewaQRPayment  from '../features/payment/pages/EsewaQRPayment'
import KhaltiPayment   from '../features/payment/pages/KhaltiPayment'
import CashPayment     from '../features/payment/pages/CashPayment'


// Other
import MyAttendance        from '../features/attendance/pages/MyAttendance'
import LoyaltyRewards      from '../features/booking/pages/LoyaltyRewards'
import MemberProfile       from '../features/member/pages/MemberProfile'

// Trainers
import TrainerList         from '../features/trainer/pages/TrainerList'
import TrainerProfile      from '../features/trainer/pages/TrainerProfile'

const MemberRoutes = () => (
  <Routes>
    <Route element={<PrivateRoute />}>
      <Route element={<RoleRoute allowedRoles={['member']} />}>

        {/* Dashboard */}
        <Route path="dashboard"              element={<MemberDashboard />}     />

        {/* Facilities */}
        <Route path="facilities"             element={<FacilitiesPage />}      />
        <Route path="facilities/:id"         element={<FacilityDetail />}      />

        {/* Booking */}
        <Route path="book"                   element={<BookingPage />}         />
        <Route path="bookings"               element={<MyBookings />}          />
        <Route path="bookings/:id"           element={<BookingDetails />}      />
        <Route path="bookings/recurring"     element={<MyRecurringBookings />} />

        {/* Membership */}
        <Route path="membership"             element={<MyMembership />}        />
        <Route path="memberships"            element={<MyMemberships />}       />
        <Route path="plans"                  element={<MembershipPlans />}     />

        {/* Payment */}
        <Route path="payments"               element={<PaymentHistory />}      />
        <Route path="payment/success"        element={<PaymentSuccess />}      />
        <Route path="payment/failed"         element={<PaymentFailed />}       />
        <Route path="payment/bank-transfer"  element={<BankTransferPayment />} />
        <Route path="payment/esewa"  element={<EsewaQRPayment />} />
        <Route path="payment/khalti" element={<KhaltiPayment  />} />
        <Route path="payment/cash"   element={<CashPayment    />} />

        {/* Other */}
        <Route path="attendance"             element={<MyAttendance />}        />
        <Route path="loyalty"               element={<LoyaltyRewards />}      />
        <Route path="profile"               element={<MemberProfile />}       />

        {/* Trainers */}
        <Route path="trainers"              element={<TrainerList />}          />
        <Route path="trainers/:id"          element={<TrainerProfile />}       />

      </Route>
    </Route>
  </Routes>
)

export default MemberRoutes
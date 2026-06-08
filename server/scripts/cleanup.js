// server/scripts/cleanup.js

import 'dotenv/config'
import mongoose from 'mongoose'

import Center from '../modules/center/center.model.js'
import User from '../modules/user/user.model.js'
import Subscription from '../modules/subscription/subscription.model.js'
import Facility from '../modules/facility/facility.model.js'
import Booking from '../modules/booking/booking.model.js'
import Payment from '../modules/payment/payment.model.js'
import Membership from '../modules/membership/membership.model.js'
import AuditLog from '../modules/audit/audit.model.js'

async function run() {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('✅ Connected to MongoDB\n')

  // Keep superadmin users — delete only owners, members, staff
  const deletedUsers = await User.deleteMany({
    role: { $in: ['owner', 'member', 'staff'] },
  })

  const [
    deletedCenters,
    deletedSubs,
    deletedFacilities,
    deletedBookings,
    deletedPayments,
    deletedMemberships,
    deletedAudit,
  ] = await Promise.all([
    Center.deleteMany({}),
    Subscription.deleteMany({}),
    Facility.deleteMany({}),
    Booking.deleteMany({}),
    Payment.deleteMany({}),
    Membership.deleteMany({}),
    AuditLog.deleteMany({}),
  ])

  console.log('🗑️  Deleted:')
  console.log(`   Users (owner/member/staff): ${deletedUsers.deletedCount}`)
  console.log(`   Centers:                    ${deletedCenters.deletedCount}`)
  console.log(`   Subscriptions:              ${deletedSubs.deletedCount}`)
  console.log(`   Facilities:                 ${deletedFacilities.deletedCount}`)
  console.log(`   Bookings:                   ${deletedBookings.deletedCount}`)
  console.log(`   Payments:                   ${deletedPayments.deletedCount}`)
  console.log(`   Memberships:                ${deletedMemberships.deletedCount}`)
  console.log(`   Audit Logs:                 ${deletedAudit.deletedCount}`)

  const remainingUsers = await User.find().select('email role')
  console.log('\n✅ Remaining users (superadmin):')
  remainingUsers.forEach((u) => console.log(`   ${u.email} (${u.role})`))

  await mongoose.disconnect()
  process.exit(0)
}

run().catch((err) => {
  console.error('❌ Error:', err)
  process.exit(1)
})
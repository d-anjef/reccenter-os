import mongoose from 'mongoose'
import { BOOKING_STATUS, PAYMENT_METHODS } from '../../constants/paymentStatus.js'

const rescheduleHistorySchema = new mongoose.Schema(
  {
    fromDate     : { type: String, required: true },
    fromStartTime: { type: String, required: true },
    fromEndTime  : { type: String, required: true },
    rescheduledAt: { type: Date, default: Date.now },
    rescheduledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false }
)

const recurringConfigSchema = new mongoose.Schema(
  {
    frequency     : { type: String, enum: ['weekly', 'monthly'], required: true },
    daysOfWeek    : { type: [String], default: [] }, 
    dayOfWeek     : { type: String, default: null }, 
    dayOfMonth    : { type: Number, min: 1, max: 31 },
    startDate     : { type: String, required: true },
    endDate       : { type: String, required: true },
    totalSlots    : { type: Number, required: true },
    slotsGenerated: { type: Number, default: 0 },
    discountPercent: { type: Number, default: 10 },
  },
  { _id: false }
)

const groupBookingSchema = new mongoose.Schema(
  {
    numberOfPeople  : { type: Number, required: true, min: 1 },
    basePrice       : { type: Number, required: true },
    discountPercent : { type: Number, default: 0 },
    discountAmount  : { type: Number, default: 0 },
    finalAmount     : { type: Number, required: true },
    groupLeaderName : { type: String, trim: true },
    groupLeaderPhone: { type: String, trim: true },
  },
  { _id: false }
)

const bookingSchema = new mongoose.Schema(
  {
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility',required: function() {
    return !['gym_membership', 'cardio_membership', 'zumba_membership'].includes(this.bookingType)
    
  },
},
    memberId  : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    bookingType: {
      type: String,
      enum: [
        // Slot-based
        'futsal_slot', 'cardio_slot',
        // Swimming
        'swimming_ticket', 'swimming_training',
        // Day passes
        'gym_daypass', 'cardio_daypass',
        // Memberships ⭐ NEW
        'gym_membership', 'cardio_membership', 'zumba_membership',
        // Enrollment
        'zumba_enrollment',
        // Recurring parent ⭐ NEW
        'futsal_recurring',
        // System
        'blocked',
      ],
      required: true,
    },

    date     : { type: String, required: true },
    startTime: { type: String, required: true },
    endTime  : { type: String, required: true },

    players          : { type: Number, default: null },
    ticketCategory   : { type: String, enum: ['child','student','adult',null], default: null },
    studentIdNumber  : { type: String, default: null },
    studentIdPhotoUrl: { type: String, default: null },
    studentIdVerified: { type: Boolean, default: false },

    ticketQr: {
  uuid       : { type: String, default: null },
  generatedAt: { type: Date, default: null },
  scannedAt  : { type: Date, default: null },
  scannedBy  : { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
},

    
    sideId       : { type: mongoose.Schema.Types.ObjectId, default: null },
    sideLabel    : { type: String, default: null },
    sideSnapshot : {
      label: { type: String, default: null },
      price: { type: Number, default: null },
    },

    groupBooking: { type: groupBookingSchema, default: null },

    trainingPackage: {
      duration       : { type: Number, default: null },
      sessionsPerWeek: { type: Number, default: null },
      expiryDate     : { type: String, default: null },
    },

    membershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Membership', default: null },
    membershipDuration: { type: Number, default: null }, // days

    scheduleId      : { type: mongoose.Schema.Types.ObjectId, ref: 'ClassSchedule', default: null },
    waitlistPosition: { type: Number, default: null },

    status: {
      type   : String,
      enum   : Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.PENDING,
    },
    reminders: {
  dayBeforeSent : { type: Boolean, default: false },
  fourHourSent  : { type: Boolean, default: false },
  thirtyMinSent : { type: Boolean, default: false },
},

    paymentId       : { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', default: null },
    paymentMethod   : { type: String, enum: [...Object.values(PAYMENT_METHODS), null], default: null },
    amountPaid      : { type: Number, default: 0 },
    advancePaid     : { type: Number, default: 0 },
    remainingAmount : { type: Number, default: 0 },
    totalAmount     : { type: Number, default: 0 }, // ⭐ NEW: full price (separate from amountPaid)

    isRecurring     : { type: Boolean, default: false },
    parentBookingId : { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    recurringConfig : { type: recurringConfigSchema, default: null },

    isFreeReward    : { type: Boolean, default: false }, // ⭐ NEW: marks free game bookings

    rescheduledFrom : { type: [rescheduleHistorySchema], default: [] },
    rescheduleCount : { type: Number, default: 0 },

    notes              : { type: String, trim: true, default: '' },
    cancelledAt        : { type: Date, default: null },
    cancelledBy        : { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    cancellationReason : { type: String, default: null },

    notificationSent: { type: Boolean, default: false },

    tentativeExpiresAt: { type: Date, default: null },

confirmedAt       : { type: Date, default: null },
paymentWindowExpiresAt: { type: Date, default: null },
emergencyCancel: {
  isEmergency: { type: Boolean, default: false },
  reason     : { type: String, default: null },
},
noShowMarkedAt: { type: Date, default: null },
  },
  
  { timestamps: true }
)

bookingSchema.index({ centerId : 1 })
bookingSchema.index({ memberId : 1 })
bookingSchema.index({ facilityId: 1 })
bookingSchema.index({ centerId : 1, date: 1 })
bookingSchema.index({ facilityId: 1, date: 1, startTime: 1 })
bookingSchema.index({ status : 1 , tentativeExpiresAt: 1 })
bookingSchema.index({ centerId : 1, status: 1 })
bookingSchema.index({ parentBookingId: 1 })
bookingSchema.index({ status: 1, paymentWindowExpiresAt: 1 })
bookingSchema.index(
  { 'ticketQr.uuid': 1 },
  { unique: true, partialFilterExpression: { 'ticketQr.uuid': { $type: 'string' } } }
)

//  Unique active slot includes pending_bank_verification
bookingSchema.index(
  { facilityId: 1, date: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['confirmed','pending','pending_cash','pending_bank_verification'] },
      bookingType: { $nin: ['gym_membership','cardio_membership','zumba_membership','futsal_recurring'] },
    },
    name: 'unique_active_slot',
  }
)

const Booking = mongoose.model('Booking', bookingSchema)
export default Booking
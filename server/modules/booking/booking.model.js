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
    frequency    : { type: String, enum: ['weekly', 'monthly'], required: true },
    dayOfWeek    : { type: String, enum: ['MON','TUE','WED','THU','FRI','SAT','SUN'] },
    dayOfMonth   : { type: Number, min: 1, max: 31 },
    startDate    : { type: String, required: true },
    endDate      : { type: String, required: true },
    totalSlots   : { type: Number, required: true },
    slotsGenerated: { type: Number, default: 0 },
  },
  { _id: false }
)

const groupBookingSchema = new mongoose.Schema(
  {
    numberOfPeople: { type: Number, required: true, min: 1 },
    basePrice     : { type: Number, required: true },
    discountPercent: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    finalAmount   : { type: Number, required: true },
    groupLeaderName: { type: String, trim: true },
    groupLeaderPhone: { type: String, trim: true },
  },
  { _id: false }
)

const bookingSchema = new mongoose.Schema(
  {
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    memberId  : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    bookingType: {
      type    : String,
      enum    : [
        'futsal_slot',
        'cardio_slot',
        'swimming_ticket',
        'swimming_training',
        'gym_daypass',
        'cardio_daypass',
        'zumba_enrollment',
        'blocked'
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

    groupBooking: { type: groupBookingSchema, default: null },

    trainingPackage: {
      duration       : { type: Number, default: null },
      sessionsPerWeek: { type: Number, default: null },
      expiryDate     : { type: String, default: null },
    },

    scheduleId      : { type: mongoose.Schema.Types.ObjectId, ref: 'ClassSchedule', default: null },
    waitlistPosition: { type: Number, default: null },

    status: {
      type   : String,
      enum   : Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.PENDING,
    },

    paymentId       : { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', default: null },
    paymentMethod   : { type: String, enum: [...Object.values(PAYMENT_METHODS), null], default: null },
    amountPaid      : { type: Number, default: 0 },
    advancePaid     : { type: Number, default: 0 },
    remainingAmount : { type: Number, default: 0 },

    isRecurring     : { type: Boolean, default: false },
    parentBookingId : { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    recurringConfig : { type: recurringConfigSchema, default: null },

    rescheduledFrom : { type: [rescheduleHistorySchema], default: [] },
    rescheduleCount : { type: Number, default: 0 },

    notes              : { type: String, trim: true, default: '' },
    cancelledAt        : { type: Date, default: null },
    cancelledBy        : { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    cancellationReason : { type: String, default: null },

    notificationSent: { type: Boolean, default: false },
  },
  { timestamps: true }
)

bookingSchema.index({ centerId : 1 })
bookingSchema.index({ memberId : 1 })
bookingSchema.index({ facilityId: 1 })
bookingSchema.index({ centerId : 1, date: 1 })
bookingSchema.index({ facilityId: 1, date: 1, startTime: 1 })
bookingSchema.index({ status : 1 })
bookingSchema.index({ centerId : 1, status: 1 })
bookingSchema.index({ parentBookingId: 1 })

bookingSchema.index(
  { facilityId: 1, date: 1, startTime: 1 },
  {
    unique : true,
    partialFilterExpression: { status: { $in: ['confirmed','pending','pending_cash'] } },
    name : 'unique_active_slot',
  }
)

const Booking = mongoose.model('Booking', bookingSchema)
export default Booking
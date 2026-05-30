import Refund   from './refund.model.js'
import Payment  from '../payment/payment.model.js'
import Booking  from '../booking/booking.model.js'
import Center   from '../center/center.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { PAYMENT_STATUS, BOOKING_STATUS } from '../../constants/paymentStatus.js'

const calculateRefundAmount = (center, booking, payment) => {
  const policy        = center.refundPolicy
  const now           = Date.now()

  if (!booking) return payment.amount

  const slotStart      = new Date(booking.date + 'T' + booking.startTime + ':00')
  const hoursUntilSlot = (slotStart - now) / (1000 * 60 * 60)

  if (hoursUntilSlot >= (policy?.fullRefundHoursBefore ?? 24)) {
    return payment.amount
  }

  if (
    hoursUntilSlot >= (policy?.partialRefundHoursBefore ?? 2) &&
    hoursUntilSlot < (policy?.fullRefundHoursBefore ?? 24)
  ) {
    return Math.round(
      (payment.amount * (policy?.partialRefundPercent ?? 50)) / 100
    )
  }

  if (policy?.noRefundAfterStart && hoursUntilSlot <= 0) return 0

  return 0
}

export const requestRefund = async ({
  bookingId, paymentId, memberId, centerId, reason,
}) => {
  const payment = await Payment.findOne({ _id: paymentId, centerId, memberId })
  if (!payment) throw new ApiError(404, 'Payment not found')

  if (payment.status !== PAYMENT_STATUS.COMPLETED) {
    throw new ApiError(400, 'Only completed payments can be refunded')
  }

  const existingRefund = await Refund.findOne({
    paymentId,
    status: { $in: ['pending', 'approved'] },
  })
  if (existingRefund) {
    throw new ApiError(409, 'A refund request already exists for this payment')
  }

  const booking = bookingId
    ? await Booking.findOne({ _id: bookingId, centerId }).lean()
    : null

  const center       = await Center.findById(centerId).lean()
  const refundAmount = calculateRefundAmount(center, booking, payment)

  if (refundAmount === 0) {
    throw new ApiError(
      400,
      'This payment is not eligible for a refund based on the center\'s refund policy.'
    )
  }

  const refund = await Refund.create({
    centerId,
    paymentId,
    bookingId : bookingId ?? null,
    memberId,
    requestReason: reason,
    refundAmount,
  })

  return refund
}

export const approveRefund = async (refundId, centerId, staffId) => {
  const refund = await Refund.findOne({ _id: refundId, centerId, status: 'pending' })
  if (!refund) throw new ApiError(404, 'Pending refund not found')

  refund.status      = 'approved'
  refund.approvedBy  = staffId
  refund.processedAt = new Date()
  await refund.save()

  // Update booking + payment status
  if (refund.bookingId) {
    await Booking.findByIdAndUpdate(refund.bookingId, {
      status: BOOKING_STATUS.REFUNDED,
    })
  }

  await Payment.findByIdAndUpdate(refund.paymentId, {
    status: PAYMENT_STATUS.REFUNDED,
  })

  return refund
}

export const rejectRefund = async (refundId, centerId, staffId, notes) => {
  const refund = await Refund.findOne({ _id: refundId, centerId, status: 'pending' })
  if (!refund) throw new ApiError(404, 'Pending refund not found')

  refund.status      = 'rejected'
  refund.approvedBy  = staffId
  refund.processedAt = new Date()
  refund.notes       = notes ?? ''
  await refund.save()

  return refund
}

export const getRefunds = async (centerId, query) => {
  const filter = { centerId }
  if (query.status) filter.status = query.status

  const totalCount            = await Refund.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const refunds = await Refund.find(filter)
    .populate('memberId',  'name email phone')
    .populate('paymentId', 'amount method')
    .populate('bookingId', 'date startTime')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { refunds, meta }
}
import Payment      from './payment.model.js'
import Booking      from '../booking/booking.model.js'
import Membership   from '../membership/membership.model.js'
import User         from '../user/user.model.js'
import Center       from '../center/center.model.js'
import ApiError     from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { PAYMENT_STATUS, PAYMENT_METHODS, BOOKING_STATUS } from '../../constants/paymentStatus.js'
import { initiateEsewaPayment, verifyEsewaPayment }   from './esewa.service.js'
import { initiateKhaltiPayment, verifyKhaltiPayment } from './khalti.service.js'
import { auditLog }   from '../auditlog/auditlog.service.js'
import { generateInvoicePdf }       from '../../shared/pdf/pdf.service.js'
import { sendPaymentReceiptEmail }  from '../../shared/email/email.service.js'

const VAT_PERCENT = 13

const calculateVat = (amount) => Math.round((amount * VAT_PERCENT) / 100)

const buildSuccessUrl = (centerId) =>
  (process.env.CLIENT_URL ?? 'http://localhost:3000') +
  '/member/payment/success?centerId=' + centerId

const buildFailureUrl = (centerId) =>
  (process.env.CLIENT_URL ?? 'http://localhost:3000') +
  '/member/payment/failed?centerId=' + centerId

const confirmReferenceStatus = async (referenceType, referenceId) => {
  if (['booking', 'ticket', 'daypass', 'enrollment'].includes(referenceType)) {
    await Booking.findByIdAndUpdate(referenceId, { status: BOOKING_STATUS.CONFIRMED })
  }

  if (referenceType === 'membership') {
    await Membership.findByIdAndUpdate(referenceId, { status: 'active' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ESEWA
// ─────────────────────────────────────────────────────────────────────────────

export const initiateEsewa = async ({
  centerId, memberId, referenceType, referenceId, amount,
}) => {
  const vatAmount = calculateVat(amount)

  const payment = await Payment.create({
    centerId,
    memberId,
    referenceType,
    referenceId,
    method   : PAYMENT_METHODS.ESEWA,
    amount,
    vatAmount,
    status   : PAYMENT_STATUS.PENDING,
  })

  const { gatewayUrl, formData } = initiateEsewaPayment({
    amount,
    paymentId : payment._id,
    successUrl: buildSuccessUrl(centerId),
    failureUrl: buildFailureUrl(centerId),
  })

  return { paymentId: payment._id, gatewayUrl, formData }
}

export const verifyEsewa = async ({ encodedData, centerId }) => {
  let decoded
  try {
    decoded = JSON.parse(Buffer.from(encodedData, 'base64').toString('utf-8'))
  } catch {
    throw new ApiError(400, 'Invalid Esewa response data')
  }

  const paymentId = decoded.transaction_uuid
  const payment   = await Payment.findOne({ _id: paymentId, centerId })
  if (!payment) throw new ApiError(404, 'Payment record not found')

  if (payment.status === PAYMENT_STATUS.COMPLETED) {
    return { success: true, payment }
  }

  const result = await verifyEsewaPayment({
    encodedData,
    amount   : payment.amount,
    paymentId: payment._id,
  })

  if (!result.success) {
    await Payment.findByIdAndUpdate(payment._id, {
      status       : PAYMENT_STATUS.FAILED,
      failureReason: result.reason,
    })
    throw new ApiError(402, 'Payment failed: ' + result.reason)
  }

  await Payment.findByIdAndUpdate(payment._id, {
    status         : PAYMENT_STATUS.COMPLETED,
    gatewayRef     : result.gatewayRef,
    gatewayResponse: result.gatewayResponse,
  })

  await confirmReferenceStatus(payment.referenceType, payment.referenceId)

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await Booking.findByIdAndUpdate(payment.referenceId, {
      paymentId : payment._id,
      amountPaid: payment.amount,
    })
  }

  const member = await User.findById(payment.memberId).select('name email').lean()
  if (member) {
    try {
      await sendPaymentReceiptEmail(member.email, member.name, payment)
    } catch { /* non-critical */ }
  }

  await auditLog({
    centerId,
    actorId   : payment.memberId,
    action    : 'PAYMENT_COMPLETED',
    resource  : 'Payment',
    resourceId: payment._id,
    meta      : { method: 'esewa', amount: payment.amount },
  })

  return { success: true, payment }
}

// ─────────────────────────────────────────────────────────────────────────────
// KHALTI
// ─────────────────────────────────────────────────────────────────────────────

export const initiateKhalti = async ({
  centerId, memberId, referenceType, referenceId, amount, description,
}) => {
  const vatAmount = calculateVat(amount)

  const payment = await Payment.create({
    centerId,
    memberId,
    referenceType,
    referenceId,
    method   : PAYMENT_METHODS.KHALTI,
    amount,
    vatAmount,
    status   : PAYMENT_STATUS.PENDING,
  })

  const member = await User.findById(memberId).select('name email phone').lean()

  const { pidx, paymentUrl } = await initiateKhaltiPayment({
    amount,
    paymentId  : payment._id,
    memberName : member?.name  ?? 'Member',
    memberEmail: member?.email ?? '',
    memberPhone: member?.phone ?? '',
    description: description ?? 'RecCenter Booking',
    successUrl : buildSuccessUrl(centerId),
    failureUrl : buildFailureUrl(centerId),
  })

  await Payment.findByIdAndUpdate(payment._id, { gatewayRef: pidx })

  return { paymentId: payment._id, paymentUrl, pidx }
}

export const verifyKhalti = async ({ pidx, centerId }) => {
  const payment = await Payment.findOne({ gatewayRef: pidx, centerId })
  if (!payment) throw new ApiError(404, 'Payment record not found')

  if (payment.status === PAYMENT_STATUS.COMPLETED) {
    return { success: true, payment }
  }

  const result = await verifyKhaltiPayment(pidx)

  if (!result.success) {
    await Payment.findByIdAndUpdate(payment._id, {
      status       : PAYMENT_STATUS.FAILED,
      failureReason: result.reason,
    })
    throw new ApiError(402, 'Payment failed: ' + result.reason)
  }

  await Payment.findByIdAndUpdate(payment._id, {
    status         : PAYMENT_STATUS.COMPLETED,
    gatewayRef     : result.gatewayRef,
    gatewayResponse: result.gatewayResponse,
  })

  await confirmReferenceStatus(payment.referenceType, payment.referenceId)

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await Booking.findByIdAndUpdate(payment.referenceId, {
      paymentId : payment._id,
      amountPaid: payment.amount,
    })
  }

  const member = await User.findById(payment.memberId).select('name email').lean()
  if (member) {
    try {
      await sendPaymentReceiptEmail(member.email, member.name, payment)
    } catch { /* non-critical */ }
  }

  await auditLog({
    centerId,
    actorId   : payment.memberId,
    action    : 'PAYMENT_COMPLETED',
    resource  : 'Payment',
    resourceId: payment._id,
    meta      : { method: 'khalti', amount: payment.amount },
  })

  return { success: true, payment }
}

// ─────────────────────────────────────────────────────────────────────────────
// CASH
// ─────────────────────────────────────────────────────────────────────────────

export const createCashPayment = async ({
  centerId, memberId, referenceType, referenceId, amount,
}) => {
  const vatAmount = calculateVat(amount)

  const payment = await Payment.create({
    centerId,
    memberId,
    referenceType,
    referenceId,
    method   : PAYMENT_METHODS.CASH,
    amount,
    vatAmount,
    status   : PAYMENT_STATUS.PENDING_CASH,
  })

  return payment
}

export const confirmCashPayment = async ({
  paymentId, centerId, staffId, amountReceived,
}) => {
  const payment = await Payment.findOne({ _id: paymentId, centerId })
  if (!payment) throw new ApiError(404, 'Payment not found')

  if (payment.status !== PAYMENT_STATUS.PENDING_CASH) {
    throw new ApiError(400, 'Cannot confirm payment with status: ' + payment.status)
  }

  payment.status         = PAYMENT_STATUS.COMPLETED
  payment.amountReceived = amountReceived
  payment.confirmedBy    = staffId
  payment.confirmedAt    = new Date()
  await payment.save()

  await confirmReferenceStatus(payment.referenceType, payment.referenceId)

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await Booking.findByIdAndUpdate(payment.referenceId, {
      paymentId : payment._id,
      amountPaid: amountReceived,
    })
  }

  const member = await User.findById(payment.memberId).select('name email').lean()
  if (member) {
    try {
      await sendPaymentReceiptEmail(member.email, member.name, payment)
    } catch { /* non-critical */ }
  }

  await auditLog({
    centerId,
    actorId   : staffId,
    action    : 'CASH_PAYMENT_CONFIRMED',
    resource  : 'Payment',
    resourceId: payment._id,
    meta      : { amountReceived, memberId: payment.memberId },
  })

  return payment
}

// ─────────────────────────────────────────────────────────────────────────────
// PROMO CODE
// ─────────────────────────────────────────────────────────────────────────────

export const applyPromoCode = async ({
  code, centerId, memberId, amount, facilityType,
}) => {
  const { default: Promo, PromoUsage } = await import('../promo/promo.model.js')

  const today = new Date().toISOString().split('T')[0]

  const promo = await Promo.findOne({
    centerId,
    code    : code.toUpperCase(),
    isActive: true,
    validFrom: { $lte: today },
    validTo  : { $gte: today },
  })

  if (!promo) throw new ApiError(404, 'Promo code not found or expired')

  if (promo.usedCount >= promo.maxUses) {
    throw new ApiError(400, 'Promo code has reached its usage limit')
  }

  if (
    !promo.applicableTo.includes('all') &&
    facilityType &&
    !promo.applicableTo.includes(facilityType)
  ) {
    throw new ApiError(400, 'Promo code is not applicable for this facility type')
  }

  if (amount < promo.minAmount) {
    throw new ApiError(
      400,
      'Minimum booking amount of Rs. ' + promo.minAmount + ' required for this promo'
    )
  }

  const memberUsage = await PromoUsage.countDocuments({ promoId: promo._id, memberId })
  if (memberUsage >= promo.perMemberLimit) {
    throw new ApiError(400, 'You have already used this promo code')
  }

  const discountAmount =
    promo.type === 'percent'
      ? Math.round((amount * promo.value) / 100)
      : Math.min(promo.value, amount)

  const discountedAmount = amount - discountAmount

  return {
    promoId        : promo._id,
    code           : promo.code,
    discountAmount,
    discountedAmount,
    originalAmount  : amount,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// HISTORY & INVOICE
// ─────────────────────────────────────────────────────────────────────────────

export const getPaymentHistory = async (requestingUser, centerId, query) => {
  const filter = { centerId }

  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  if (query.status) filter.status = query.status
  if (query.method) filter.method = query.method

  if (query.from || query.to) {
    filter.createdAt = {}
    if (query.from) filter.createdAt.$gte = new Date(query.from)
    if (query.to)   filter.createdAt.$lte = new Date(query.to)
  }

  const totalCount            = await Payment.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const payments = await Payment.find(filter)
    .populate('memberId',    'name email phone')
    .populate('confirmedBy', 'name')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { payments, meta }
}

export const getPaymentById = async (paymentId, centerId, requestingUser) => {
  const filter = { _id: paymentId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const payment = await Payment.findOne(filter)
    .populate('memberId',    'name email phone')
    .populate('confirmedBy', 'name')
    .lean()

  if (!payment) throw new ApiError(404, 'Payment not found')
  return payment
}

export const markPaymentRefunded = async (paymentId, centerId, staffId) => {
  const payment = await Payment.findOne({ _id: paymentId, centerId })
  if (!payment) throw new ApiError(404, 'Payment not found')

  if (payment.status !== PAYMENT_STATUS.COMPLETED) {
    throw new ApiError(400, 'Only completed payments can be marked as refunded')
  }

  payment.status      = PAYMENT_STATUS.REFUNDED
  payment.confirmedBy = staffId
  payment.confirmedAt = new Date()
  await payment.save()

  await auditLog({
    centerId,
    actorId   : staffId,
    action    : 'PAYMENT_REFUNDED',
    resource  : 'Payment',
    resourceId: payment._id,
    meta      : { amount: payment.amount },
  })

  return payment
}
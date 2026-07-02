import Payment    from './payment.model.js'
import Booking    from '../booking/booking.model.js'
import Membership from '../membership/membership.model.js'
import User       from '../user/user.model.js'
import Center     from '../center/center.model.js'
import ApiError   from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import {
  PAYMENT_STATUS,
  PAYMENT_METHODS,
  BOOKING_STATUS,
} from '../../constants/paymentStatus.js'
import { initiateEsewaPayment, verifyEsewaPayment }   from './esewa.service.js'
import { initiateKhaltiPayment, verifyKhaltiPayment } from './khalti.service.js'
import { auditLog }                from '../auditlog/auditlog.service.js'
import { sendPaymentReceiptEmail } from '../../shared/email/email.service.js'

const VAT_PERCENT = 13
const calculateVat = (amount) => Math.round((amount * VAT_PERCENT) / 100)

const buildSuccessUrl = (centerId) =>
  (process.env.CLIENT_URL ?? 'http://localhost:3000') +
  '/member/payment/success?centerId=' + centerId

const buildFailureUrl = (centerId) =>
  (process.env.CLIENT_URL ?? 'http://localhost:3000') +
  '/member/payment/failed?centerId=' + centerId

const confirmReferenceStatus = async (referenceType, referenceId, paymentId) => {
  const { handleOnlinePaymentSuccess } = await import('../booking/booking.service.js')

  if (['booking', 'ticket', 'daypass'].includes(referenceType)) {
    await handleOnlinePaymentSuccess(referenceId, paymentId)
  }

  if (referenceType === 'membership') {
    const booking = await Booking.findOne({ membershipId: referenceId })
    if (booking) {
      await handleOnlinePaymentSuccess(booking._id, paymentId)
    } else {
      await Membership.findByIdAndUpdate(referenceId, { status: 'active' })
    }
  }
}

// ─────────────────────────────────────────────────────────────
// ESEWA (gateway redirect)
// ─────────────────────────────────────────────────────────────

export const initiateEsewa = async ({
  centerId, memberId, referenceType, referenceId, amount,
}) => {
  const vatAmount = calculateVat(amount)

  const payment = await Payment.create({
    centerId, memberId, referenceType, referenceId,
    method: PAYMENT_METHODS.ESEWA,
    amount, vatAmount,
    status: PAYMENT_STATUS.PENDING,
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
    throw new ApiError(400, 'Invalid eSewa response data')
  }

  const paymentId = decoded.transaction_uuid
  const payment   = await Payment.findOne({ _id: paymentId, centerId })
  if (!payment) throw new ApiError(404, 'Payment record not found')

  if (payment.status === PAYMENT_STATUS.COMPLETED) return { success: true, payment }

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

  await confirmReferenceStatus(payment.referenceType, payment.referenceId, payment._id)

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await Booking.findByIdAndUpdate(payment.referenceId, {
      paymentId : payment._id,
      amountPaid: payment.amount,
    })
  }

  try {
  const populatedBooking = await Booking.findOne({ paymentId: payment._id })
    .populate('facilityId', 'name type sport')
    .populate('memberId', 'name email phone')
    .lean()

  if (populatedBooking) {
    // Generate QR for the ticket
    try {
      const { generateTicketQr } = await import('../booking/ticketQr.service.js')
      await generateTicketQr(populatedBooking._id)
    } catch (err) {
      console.warn('[TicketQR] Generation failed:', err.message)
    }

    // Refetch with QR
    const bookingWithQr = await Booking.findById(populatedBooking._id)
      .populate('facilityId', 'name type sport')
      .populate('memberId', 'name email phone')
      .lean()

    const tenant = await Center.findById(centerId).lean().catch(() => null)

    if (bookingWithQr.memberId?.email) {
      const { sendPaymentReceivedEmail } = await import('../../shared/email/email.service.js')
      sendPaymentReceivedEmail({
        to        : bookingWithQr.memberId.email,
        memberName: bookingWithQr.memberId.name,
        booking   : bookingWithQr,
        payment,
        tenant,
      }).catch((err) => console.warn('[Email] Payment received failed:', err.message))
    }
  }
} catch (err) {
  console.warn('[Payment] Post-verify notification failed:', err.message)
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

// ─────────────────────────────────────────────────────────────
// KHALTI (gateway redirect)
// ─────────────────────────────────────────────────────────────

export const initiateKhalti = async ({
  centerId, memberId, referenceType, referenceId, amount, description,
}) => {
  const vatAmount = calculateVat(amount)

  const payment = await Payment.create({
    centerId, memberId, referenceType, referenceId,
    method: PAYMENT_METHODS.KHALTI,
    amount, vatAmount,
    status: PAYMENT_STATUS.PENDING,
  })

  const member = await User.findById(memberId).select('name email phone').lean()

  const { pidx, paymentUrl } = await initiateKhaltiPayment({
    amount,
    paymentId  : payment._id,
    memberName : member?.name  ?? 'Member',
    memberEmail: member?.email ?? '',
    memberPhone: member?.phone ?? '',
    description: description   ?? 'RecCenter Booking',
    successUrl : buildSuccessUrl(centerId),
    failureUrl : buildFailureUrl(centerId),
  })

  await Payment.findByIdAndUpdate(payment._id, { gatewayRef: pidx })

  return { paymentId: payment._id, paymentUrl, pidx }
}

export const verifyKhalti = async ({ pidx, centerId }) => {
  const payment = await Payment.findOne({ gatewayRef: pidx, centerId })
  if (!payment) throw new ApiError(404, 'Payment record not found')

  if (payment.status === PAYMENT_STATUS.COMPLETED) return { success: true, payment }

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

  await confirmReferenceStatus(payment.referenceType, payment.referenceId, payment._id)

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await Booking.findByIdAndUpdate(payment.referenceId, {
      paymentId : payment._id,
      amountPaid: payment.amount,
    })
  }

  const member = await User.findById(payment.memberId).select('name email').lean()
  if (member) {
    try { await sendPaymentReceiptEmail(member.email, member.name, payment) } catch { /* ok */ }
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

// ─────────────────────────────────────────────────────────────
// CASH
// ─────────────────────────────────────────────────────────────

export const createCashPayment = async ({
  centerId, memberId, referenceType, referenceId, amount,
}) => {
  const vatAmount = calculateVat(amount)

  const payment = await Payment.create({
    centerId, memberId, referenceType, referenceId,
    method: PAYMENT_METHODS.CASH,
    amount, vatAmount,
    status: PAYMENT_STATUS.PENDING_CASH,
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

  await confirmReferenceStatus(payment.referenceType, payment.referenceId, payment._id)

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await Booking.findByIdAndUpdate(payment.referenceId, {
      paymentId : payment._id,
      amountPaid: amountReceived,
    })
  }

  const member = await User.findById(payment.memberId).select('name email').lean()
  if (member) {
    try { await sendPaymentReceiptEmail(member.email, member.name, payment) } catch { /* ok */ }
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

// ─────────────────────────────────────────────────────────────
// BANK TRANSFER
// ─────────────────────────────────────────────────────────────

export const initiateBankTransfer = async ({
  centerId, memberId, referenceType, referenceId, amount,
}) => {
  const vatAmount    = calculateVat(amount)
  const center       = await Center.findById(centerId).lean()
  const bankAccounts = (center?.paymentConfig?.bankAccounts || []).filter((b) => b.isActive)

  if (bankAccounts.length === 0) {
    throw new ApiError(400, 'This center has no bank accounts configured for bank transfer')
  }

  const payment = await Payment.create({
    centerId, memberId, referenceType, referenceId,
    method: PAYMENT_METHODS.BANK_TRANSFER,
    amount, vatAmount,
    status: PAYMENT_STATUS.PENDING_BANK_VERIFICATION,
  })

  let paymentWindowExpiresAt = null

if (['booking', 'ticket', 'daypass'].includes(referenceType)) {
  const booking = await Booking.findById(referenceId).lean()
  if (booking) {
    const { calculatePaymentWindowMinutes } = await import('../booking/booking.policy.js')
    const centerDoc = await Center.findById(centerId).lean()
    const windowMins = calculatePaymentWindowMinutes(booking.date, booking.startTime, centerDoc)
    paymentWindowExpiresAt = new Date(Date.now() + windowMins * 60 * 1000)

    await Booking.findByIdAndUpdate(referenceId, {
      paymentId: payment._id,
      status   : BOOKING_STATUS.PENDING_BANK_VERIFICATION,
      paymentWindowExpiresAt,
    })
  }
}

return {
  paymentId    : payment._id,
  bankAccounts,
  amount,
  referenceNote: 'PAY-' + String(payment._id).slice(-8).toUpperCase(),
  paymentWindowExpiresAt,
}
}

export const uploadBankTransferProof = async ({
  paymentId, centerId, memberId, proofUrl, bankName, referenceNumber, notes,
}) => {
  const payment = await Payment.findOne({ _id: paymentId, centerId, memberId })
  if (!payment) throw new ApiError(404, 'Payment not found')

  if (payment.method !== PAYMENT_METHODS.BANK_TRANSFER) {
    throw new ApiError(400, 'This payment is not a bank transfer')
  }

  if (payment.status === PAYMENT_STATUS.COMPLETED) {
    throw new ApiError(400, 'Payment is already completed')
  }

  payment.bankTransferProof   = proofUrl
  payment.bankName            = bankName
  payment.bankReferenceNumber = referenceNumber
  payment.bankTransferNotes   = notes ?? ''
  payment.status              = PAYMENT_STATUS.PENDING_BANK_VERIFICATION

  await Booking.findOneAndUpdate(
  { paymentId: payment._id },
  { paymentWindowExpiresAt: null }
).catch(() => {})

  await payment.save()

  return payment
}

export const getPendingBankTransfers = async (centerId, query) => {
  const filter = {
    centerId,
    status: PAYMENT_STATUS.PENDING_BANK_VERIFICATION,
    bankTransferProof: { $ne: null },  
  }
  // Note: removed method filter — now shows bank_transfer + esewa + khalti

  const totalCount            = await Payment.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const payments = await Payment.find(filter)
    .populate('memberId', 'name email phone')
    .skip(skip)
    .limit(limit)
    .sort({ updatedAt: -1 })  
    .lean()

  return { payments, meta }
}

export const verifyBankTransfer = async ({ paymentId, centerId, staffId }) => {
  const payment = await Payment.findOne({ _id: paymentId, centerId })
  if (!payment) throw new ApiError(404, 'Payment not found')

  // ✅ Allow bank_transfer, esewa, khalti
  const allowedMethods = [
    PAYMENT_METHODS.BANK_TRANSFER,
    PAYMENT_METHODS.ESEWA,
    PAYMENT_METHODS.KHALTI,
  ]
  if (!allowedMethods.includes(payment.method)) {
    throw new ApiError(400, 'This payment method does not require manual verification')
  }

  if (payment.status !== PAYMENT_STATUS.PENDING_BANK_VERIFICATION) {
    throw new ApiError(400, 'Cannot verify payment with status: ' + payment.status)
  }

  if (!payment.bankTransferProof) {
    throw new ApiError(400, 'No payment proof uploaded yet')
  }

  payment.status      = PAYMENT_STATUS.COMPLETED
  payment.verifiedBy  = staffId
  payment.verifiedAt  = new Date()
  payment.confirmedBy = staffId
  payment.confirmedAt = new Date()
  await payment.save()

  const { handleOnlinePaymentSuccess } = await import('../booking/booking.service.js')

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await handleOnlinePaymentSuccess(payment.referenceId, payment._id)
  }

  if (payment.referenceType === 'membership') {
    const booking = await Booking.findOne({ membershipId: payment.referenceId })
    if (booking) {
      await handleOnlinePaymentSuccess(booking._id, payment._id)
    } else {
      await Membership.findByIdAndUpdate(payment.referenceId, {
        status    : 'active',
        paymentId : payment._id,
        amountPaid: payment.amount,
      })
    }
  }

  const member = await User.findById(payment.memberId).select('name email').lean()
  if (member?.email) {
    try { await sendPaymentReceiptEmail(member.email, member.name, payment) } catch { /* ok */ }
  }

  await auditLog({
    centerId,
    actorId   : staffId,
    action    : 'PAYMENT_VERIFIED',
    resource  : 'Payment',
    resourceId: payment._id,
    meta      : { method: payment.method, amount: payment.amount, memberId: payment.memberId },
  })

  return payment
}
export const rejectBankTransfer = async ({ paymentId, centerId, staffId, reason }) => {
  const payment = await Payment.findOne({ _id: paymentId, centerId })
  if (!payment) throw new ApiError(404, 'Payment not found')

  const allowedMethods = [
    PAYMENT_METHODS.BANK_TRANSFER,
    PAYMENT_METHODS.ESEWA,
    PAYMENT_METHODS.KHALTI,
  ]
  if (!allowedMethods.includes(payment.method)) {
    throw new ApiError(400, 'This payment method cannot be rejected here')
  }

  if (payment.status !== PAYMENT_STATUS.PENDING_BANK_VERIFICATION) {
    throw new ApiError(400, 'Cannot reject payment with status: ' + payment.status)
  }

  payment.status          = PAYMENT_STATUS.REJECTED
  payment.rejectionReason = reason
  payment.verifiedBy      = staffId
  payment.verifiedAt      = new Date()
  await payment.save()

  if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
    await Booking.findByIdAndUpdate(payment.referenceId, {
      status   : BOOKING_STATUS.CANCELLED,
      paymentId: null,
    })
  }

  if (payment.referenceType === 'membership') {
    const booking = await Booking.findOne({ membershipId: payment.referenceId })
    if (booking) {
      await Booking.findByIdAndUpdate(booking._id, {
        status   : BOOKING_STATUS.CANCELLED,
        paymentId: null,
      })
    }
    await Membership.findByIdAndUpdate(payment.referenceId, { status: 'cancelled' })
  }

  const member = await User.findById(payment.memberId).select('name email').lean()
  if (member?.email) {
    try {
      const { sendBankTransferRejectedEmail } = await import('../../shared/email/email.service.js')
      if (sendBankTransferRejectedEmail) {
        await sendBankTransferRejectedEmail(member.email, member.name, { reason, paymentId })
      }
    } catch { /* ok */ }
  }

  await auditLog({
    centerId,
    actorId   : staffId,
    action    : 'PAYMENT_REJECTED',
    resource  : 'Payment',
    resourceId: payment._id,
    meta      : { method: payment.method, reason, memberId: payment.memberId },
  })

  return payment
}
// ─────────────────────────────────────────────────────────────
// QR PAYMENT (eSewa / Khalti personal number)
// ─────────────────────────────────────────────────────────────
export const initiateQRPayment = async ({
  centerId, memberId, referenceType, referenceId, amount, method,
}) => {
  if (!['esewa', 'khalti'].includes(method)) {
    throw new ApiError(400, 'Method must be esewa or khalti')
  }

  const center = await Center.findById(centerId).select('paymentConfig').lean()
  if (!center) throw new ApiError(404, 'Center not found')

  const cfg       = center.paymentConfig || {}
  const methodCfg = cfg[method]

  if (!methodCfg?.enabled) {
    throw new ApiError(400, `${method} payments are not enabled for this center`)
  }
  if (!methodCfg.number) {
    throw new ApiError(400, `${method} number not configured. Contact the center.`)
  }

  // ⭐ Check if a pending payment already exists for this reference
  const existing = await Payment.findOne({
    centerId,
    memberId,
    referenceType,
    referenceId,
    method,
    status: { $in: [PAYMENT_STATUS.PENDING, PAYMENT_STATUS.PENDING_BANK_VERIFICATION] },
  })

 if (existing) {
  const booking = await Booking.findById(referenceId).select('paymentWindowExpiresAt').lean()
  return {
    paymentId    : existing._id,
    method,
    amount       : existing.amount,
    referenceNote: 'PAY-' + String(existing._id).slice(-8).toUpperCase(),
    paymentWindowExpiresAt: booking?.paymentWindowExpiresAt ?? null,
    payTo: {
      number  : methodCfg.number,
      qrImage : methodCfg.qrImage || null,
      name    : methodCfg.name    || null,
    },
  }
}

  // Create new only if none exists
  const vatAmount = calculateVat(amount)
  const payment = await Payment.create({
    centerId, memberId, referenceType, referenceId,
    method,
    amount, vatAmount,
    status: PAYMENT_STATUS.PENDING_BANK_VERIFICATION,
  })

  let paymentWindowExpiresAt = null

if (['booking', 'ticket', 'daypass'].includes(referenceType)) {
  const booking = await Booking.findById(referenceId).lean()
  if (booking) {
    const { calculatePaymentWindowMinutes } = await import('../booking/booking.policy.js')
    const centerDoc = await Center.findById(centerId).lean()
    const windowMins = calculatePaymentWindowMinutes(booking.date, booking.startTime, centerDoc)
    paymentWindowExpiresAt = new Date(Date.now() + windowMins * 60 * 1000)

    await Booking.findByIdAndUpdate(referenceId, {
      paymentId: payment._id,
      status   : BOOKING_STATUS.PENDING_BANK_VERIFICATION,
      paymentWindowExpiresAt,
    })
  }
}

return {
  paymentId    : payment._id,
  method,
  amount,
  referenceNote: 'PAY-' + String(payment._id).slice(-8).toUpperCase(),
  paymentWindowExpiresAt,
  payTo: {
    number  : methodCfg.number,
    qrImage : methodCfg.qrImage || null,
    name    : methodCfg.name    || null,
  },
}
}

export const uploadQRProof = async ({
  paymentId, centerId, memberId, proofUrl, transactionId, notes,
}) => {
  const payment = await Payment.findOne({ _id: paymentId, centerId, memberId })
  if (!payment) throw new ApiError(404, 'Payment not found')

  if (!['esewa', 'khalti'].includes(payment.method)) {
    throw new ApiError(400, 'This endpoint is only for eSewa/Khalti payments')
  }

  if (payment.status === PAYMENT_STATUS.COMPLETED) {
    throw new ApiError(400, 'Payment is already completed')
  }

  payment.bankTransferProof   = proofUrl
  payment.bankReferenceNumber = transactionId || null
  payment.bankTransferNotes   = notes         || ''
  payment.status              = PAYMENT_STATUS.PENDING_BANK_VERIFICATION
  await payment.save()

  // Clear payment window on booking
  await Booking.findOneAndUpdate(
    { paymentId: payment._id },
    { paymentWindowExpiresAt: null }
  ).catch(() => {})

  // Notify owner that payment awaits verification
  try {
    if (['booking', 'ticket', 'daypass'].includes(payment.referenceType)) {
      const { default: notifyBooking } = await import('../booking/booking.service.js')
        .then((m) => ({ default: null }))
        .catch(() => ({ default: null }))

      const { notifyOwnerOfNewBooking } = await import('../booking/booking.service.js').catch(() => ({}))

      if (notifyOwnerOfNewBooking) {
        notifyOwnerOfNewBooking(payment.referenceId).catch(() => {})
      }
    }
  } catch (err) {
    console.warn('[Payment] Owner notification failed:', err.message)
  }

  try {
  const { notifyOwnerOfNewBooking } = await import('../booking/booking.service.js').catch(() => ({}))
  if (notifyOwnerOfNewBooking) {
    notifyOwnerOfNewBooking(payment.referenceId).catch(() => {})
  }
} catch (err) {
  console.warn('[Payment] Owner notification failed:', err.message)
}

  return payment
}

// ─────────────────────────────────────────────────────────────
// CENTER PAYMENT METHODS (member-facing)
// ─────────────────────────────────────────────────────────────

export const getCenterPaymentMethods = async (centerId) => {
  const center = await Center.findById(centerId)
    .select('paymentConfig name')
    .lean()

  if (!center) throw new ApiError(404, 'Center not found')

  const cfg            = center.paymentConfig || {}
  const hasActiveBanks = (cfg.bankAccounts || []).some((b) => b.isActive)

  return {
    cash        : cfg.cashEnabled !== false,
    bankTransfer: cfg.bankTransferEnabled === true && hasActiveBanks,
    esewa       : cfg.esewa?.enabled  === true && !!cfg.esewa?.number,
    khalti      : cfg.khalti?.enabled === true && !!cfg.khalti?.number,

    esewaDetails: cfg.esewa?.enabled
      ? { number: cfg.esewa.number, qrImage: cfg.esewa.qrImage, name: cfg.esewa.name }
      : null,

    khaltiDetails: cfg.khalti?.enabled
      ? { number: cfg.khalti.number, qrImage: cfg.khalti.qrImage, name: cfg.khalti.name }
      : null,

    bankAccounts: hasActiveBanks
      ? (cfg.bankAccounts || []).filter((b) => b.isActive)
      : [],
  }
}

// ─────────────────────────────────────────────────────────────
// INVOICE
// ─────────────────────────────────────────────────────────────

export const generatePaymentInvoice = async (paymentId, centerId, requestingUser) => {
  const filter = { _id: paymentId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const payment = await Payment.findOne(filter).lean()
  if (!payment) throw new ApiError(404, 'Payment not found')

  if (payment.status !== PAYMENT_STATUS.COMPLETED) {
    throw new ApiError(400, 'Invoice only available for completed payments')
  }

  if (payment.invoiceUrl) return { invoiceUrl: payment.invoiceUrl }

  const [member, center] = await Promise.all([
    User.findById(payment.memberId).select('name email phone').lean(),
    Center.findById(centerId).select('name email phone address branding').lean(),
  ])

  const { generateAndStoreInvoice } = await import('../../shared/pdf/pdf.service.js')
  const invoiceUrl = await generateAndStoreInvoice({ payment, member, center })

  await Payment.findByIdAndUpdate(paymentId, { invoiceUrl })

  return { invoiceUrl }
}

// ─────────────────────────────────────────────────────────────
// PROMO CODE
// ─────────────────────────────────────────────────────────────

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
    throw new ApiError(400, `Minimum booking amount of Rs. ${promo.minAmount} required`)
  }

  const memberUsage = await PromoUsage.countDocuments({ promoId: promo._id, memberId })
  if (memberUsage >= promo.perMemberLimit) {
    throw new ApiError(400, 'You have already used this promo code')
  }

  const discountAmount = promo.type === 'percent'
    ? Math.round((amount * promo.value) / 100)
    : Math.min(promo.value, amount)

  return {
    promoId        : promo._id,
    code           : promo.code,
    discountAmount,
    discountedAmount: amount - discountAmount,
    originalAmount  : amount,
  }
}

// ─────────────────────────────────────────────────────────────
// PAYMENT HISTORY
// ─────────────────────────────────────────────────────────────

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
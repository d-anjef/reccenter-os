// server/modules/upgradeRequest/upgradeRequest.service.js

import UpgradeRequest from './upgradeRequest.model.js'
import { PLAN_CONFIG } from '../subscription/subscription.model.js'
import { changePlan, getSubscription } from '../subscription/subscription.service.js'
import Center from '../center/center.model.js'
import User from '../user/user.model.js'
import AuditLog from '../audit/audit.model.js'
import ApiError from '../../utils/ApiError.js'
import { sendUpgradeRequestEmail, sendUpgradeApprovedEmail, sendUpgradeRejectedEmail } from '../../shared/email/email.service.js'

// ──────────────────────────────────────────────────────────────
// OWNER: Submit upgrade request
// ──────────────────────────────────────────────────────────────
export const submitUpgradeRequest = async ({
  centerId,
  requestedBy,
  requestedPlan,
  paymentMethod,
  transactionId,
  proofUrl,
  notes,
}) => {
  // 1. Validate plan
  const planConfig = PLAN_CONFIG[requestedPlan]
  if (!planConfig) throw new ApiError(400, 'Invalid plan selected')

  // 2. Get current subscription
  const sub = await getSubscription(centerId)
  if (!sub) throw new ApiError(404, 'No subscription found for this center')

  // 3. Prevent downgrades for now
  const planOrder = { trial: 0, basic: 1, pro: 2, enterprise: 3 }
  if (planOrder[requestedPlan] <= planOrder[sub.plan]) {
    throw new ApiError(400, 'You can only upgrade to a higher plan')
  }

  // 4. Check for existing pending request
  const existingPending = await UpgradeRequest.findOne({
    centerId,
    status: 'pending',
  })
  if (existingPending) {
    throw new ApiError(409, 'You already have a pending upgrade request. Please wait for review.')
  }

  // 5. Create request
  const request = await UpgradeRequest.create({
    centerId,
    requestedBy,
    currentPlan: sub.plan,
    requestedPlan,
    amount: planConfig.price,
    paymentMethod,
    transactionId,
    proofUrl,
    notes,
  })

  // 6. Audit log
  await AuditLog.create({
    centerId,
    actor: { userId: requestedBy, role: 'owner' },
    action: 'SUBSCRIPTION_UPGRADED',
    target: 'UpgradeRequest',
    targetId: request._id,
    metadata: {
      from: sub.plan,
      to: requestedPlan,
      amount: planConfig.price,
      status: 'pending',
    },
  })

   // 7. Email notifications (non-critical, run in parallel)
  try {
    const [center, owner, superadmins] = await Promise.all([
      Center.findById(centerId).select('name email phone address city branding'),
      User.findById(requestedBy).select('name email'),
      User.find({ role: 'superadmin', isActive: true }).select('email name').lean(),
    ])

    const { sendUpgradeRequestEmail, sendUpgradeRequestSuperadminEmail } = await import(
      '../../shared/email/email.service.js'
    )

    sendUpgradeRequestEmail({
      ownerEmail   : owner?.email,
      ownerName    : owner?.name,
      centerName   : center?.name,
      currentPlan  : sub.plan,
      requestedPlan,
      amount       : planConfig.price,
      transactionId,
      tenant       : center,
    }).catch((err) => console.warn('[Email] Owner upgrade-request email failed:', err.message))

    for (const admin of superadmins) {
      if (!admin.email) continue
      sendUpgradeRequestSuperadminEmail({
        to           : admin.email,
        centerName   : center?.name,
        ownerName    : owner?.name,
        ownerEmail   : owner?.email,
        currentPlan  : sub.plan,
        requestedPlan,
        amount       : planConfig.price,
        paymentMethod,
        transactionId,
        proofUrl,
      }).catch((err) => console.warn('[Email] Superadmin upgrade-request email failed:', err.message))
    }
  } catch (err) {
    console.error('Failed to send upgrade request emails:', err.message)
  }

  return request
}

// ──────────────────────────────────────────────────────────────
// OWNER: Get my upgrade requests
// ──────────────────────────────────────────────────────────────
export const getMyUpgradeRequests = async (centerId) => {
  return UpgradeRequest.find({ centerId })
    .sort({ createdAt: -1 })
    .populate('reviewedBy', 'name email')
    .lean()
}

// ──────────────────────────────────────────────────────────────
// OWNER: Cancel own pending request
// ──────────────────────────────────────────────────────────────
export const cancelUpgradeRequest = async (requestId, centerId) => {
  const request = await UpgradeRequest.findOne({ _id: requestId, centerId })
  if (!request) throw new ApiError(404, 'Upgrade request not found')
  if (request.status !== 'pending') {
    throw new ApiError(400, 'Only pending requests can be cancelled')
  }

  await request.deleteOne()
  return { message: 'Upgrade request cancelled' }
}

// ──────────────────────────────────────────────────────────────
// SUPERADMIN: List all upgrade requests
// ──────────────────────────────────────────────────────────────
export const getAllUpgradeRequests = async ({ status, page = 1, limit = 20 }) => {
  const query = {}
  if (status) query.status = status

  const skip = (page - 1) * limit

  const [requests, total] = await Promise.all([
    UpgradeRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('centerId', 'name slug')
      .populate('requestedBy', 'name email phone')
      .populate('reviewedBy', 'name email'),
    UpgradeRequest.countDocuments(query),
  ])

  const pendingCount = await UpgradeRequest.countDocuments({ status: 'pending' })

  return {
    requests,
    total,
    pendingCount,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

// ──────────────────────────────────────────────────────────────
// SUPERADMIN: Approve upgrade request
// ──────────────────────────────────────────────────────────────
export const approveUpgradeRequest = async (requestId, superAdminId) => {
  const request = await UpgradeRequest.findById(requestId)
    .populate('centerId', 'name')
    .populate('requestedBy', 'name email')

  if (!request) throw new ApiError(404, 'Upgrade request not found')
  if (request.status !== 'pending') {
    throw new ApiError(400, `Request is already ${request.status}`)
  }

  // 1. Mark as approved
  request.status = 'approved'
  request.reviewedBy = superAdminId
  request.reviewedAt = new Date()
  await request.save()

  // 2. Trigger actual plan change (generates invoice + audit log)
  const updatedSub = await changePlan(
    request.centerId._id,
    request.requestedPlan,
    superAdminId,
    'superadmin'
  )

  // 3. Email notification
  // 3. Email notification (with invoice)
  try {
    const center = await Center.findById(request.centerId._id)
      .select('name email phone address city branding socialLinks')
      .lean()

    // Find latest invoice URL from updated subscription
    const latestInvoice = updatedSub?.invoices?.[updatedSub.invoices.length - 1]
    const invoiceUrl    = latestInvoice?.downloadUrl ?? null

    await sendUpgradeApprovedEmail({
      ownerEmail: request.requestedBy.email,
      ownerName : request.requestedBy.name,
      centerName: request.centerId.name,
      newPlan   : request.requestedPlan,
      amount    : request.amount,
      invoiceUrl,
      tenant    : center,
    })

    // Send invoice as separate email too
    if (latestInvoice && invoiceUrl) {
      const { sendSubscriptionInvoiceEmail } = await import('../../shared/email/email.service.js')
      sendSubscriptionInvoiceEmail({
        to            : request.requestedBy.email,
        ownerName     : request.requestedBy.name,
        centerName    : request.centerId.name,
        invoiceNumber : latestInvoice.invoiceNumber,
        plan          : request.requestedPlan,
        amount        : request.amount,
        periodStart   : latestInvoice.billingPeriod?.start,
        periodEnd     : latestInvoice.billingPeriod?.end,
        invoiceUrl,
        tenant        : center,
      }).catch((err) => console.warn('[Email] Invoice email failed:', err.message))
    }
  } catch (err) {
    console.error('Failed to send approval email:', err.message)
  }
  return { request, subscription: updatedSub }
}

// ──────────────────────────────────────────────────────────────
// SUPERADMIN: Reject upgrade request
// ──────────────────────────────────────────────────────────────
export const rejectUpgradeRequest = async (requestId, superAdminId, rejectionReason) => {
  if (!rejectionReason || rejectionReason.trim().length < 5) {
    throw new ApiError(400, 'Rejection reason is required (min 5 characters)')
  }

  const request = await UpgradeRequest.findById(requestId)
    .populate('centerId', 'name')
    .populate('requestedBy', 'name email')

  if (!request) throw new ApiError(404, 'Upgrade request not found')
  if (request.status !== 'pending') {
    throw new ApiError(400, `Request is already ${request.status}`)
  }

  request.status = 'rejected'
  request.reviewedBy = superAdminId
  request.reviewedAt = new Date()
  request.rejectionReason = rejectionReason.trim()
  await request.save()

  // Audit log
  await AuditLog.create({
    centerId: request.centerId._id,
    actor: { userId: superAdminId, role: 'superadmin' },
    action: 'SUBSCRIPTION_UPGRADED',
    target: 'UpgradeRequest',
    targetId: request._id,
    metadata: {
      status: 'rejected',
      reason: rejectionReason,
    },
  })

   // Email notification
  try {
    const center = await Center.findById(request.centerId._id)
      .select('name email phone address city branding socialLinks')
      .lean()

    await sendUpgradeRejectedEmail({
      ownerEmail   : request.requestedBy.email,
      ownerName    : request.requestedBy.name,
      centerName   : request.centerId.name,
      requestedPlan: request.requestedPlan,
      reason       : rejectionReason,
      tenant       : center,
    })
  } catch (err) {
    console.error('Failed to send rejection email:', err.message)
  }
  return request
}

// ──────────────────────────────────────────────────────────────
// Get single request (for both owner & superadmin)
// ──────────────────────────────────────────────────────────────
export const getRequestById = async (requestId) => {
  const request = await UpgradeRequest.findById(requestId)
    .populate('centerId', 'name slug')
    .populate('requestedBy', 'name email phone')
    .populate('reviewedBy', 'name email')

  if (!request) throw new ApiError(404, 'Upgrade request not found')
  return request
}
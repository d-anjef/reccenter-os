import asyncHandler      from '../../utils/asyncHandler.js'
import ApiResponse       from '../../utils/ApiResponse.js'
import * as paymentService from './payment.service.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

export const initiateEsewa = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const { referenceType, referenceId, amount } = req.body
  const result = await paymentService.initiateEsewa({
    centerId, memberId: req.user._id, referenceType, referenceId, amount,
  })
  res.status(200).json(new ApiResponse(200, 'eSewa initiated', result))
})

export const verifyEsewa = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.verifyEsewa({
    encodedData: req.body.encodedData, centerId,
  })
  res.status(200).json(new ApiResponse(200, 'eSewa verified', result))
})

export const initiateKhalti = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const { referenceType, referenceId, amount, description } = req.body
  const result = await paymentService.initiateKhalti({
    centerId, memberId: req.user._id, referenceType, referenceId, amount, description,
  })
  res.status(200).json(new ApiResponse(200, 'Khalti initiated', result))
})

export const verifyKhalti = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.verifyKhalti({
    pidx: req.body.pidx, centerId,
  })
  res.status(200).json(new ApiResponse(200, 'Khalti verified', result))
})

export const confirmCash = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const payment = await paymentService.confirmCashPayment({
    paymentId      : req.params.id,
    centerId,
    staffId        : req.user._id,
    amountReceived : req.body.amountReceived,
  })
  res.status(200).json(new ApiResponse(200, 'Cash payment confirmed', payment))
})

export const applyPromoCode = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const { code, amount, facilityType } = req.body
  const result = await paymentService.applyPromoCode({
    code, centerId, memberId: req.user._id, amount, facilityType,
  })
  res.status(200).json(new ApiResponse(200, 'Promo applied', result))
})

export const getPaymentHistory = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.getPaymentHistory(req.user, centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Payment history retrieved', result))
})

export const getPaymentById = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const payment = await paymentService.getPaymentById(req.params.id, centerId, req.user)
  res.status(200).json(new ApiResponse(200, 'Payment retrieved', payment))
})

export const markRefunded = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const payment = await paymentService.markPaymentRefunded(
    req.params.id, centerId, req.user._id
  )
  res.status(200).json(new ApiResponse(200, 'Payment refunded', payment))
})

export const submitBankTransfer = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.submitBankTransfer({
    centerId,
    memberId      : req.user._id,
    ...req.body,
  })
  res.status(200).json(new ApiResponse(200, 'Bank transfer submitted', result))
})

export const submitQrPayment = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.submitQrPayment({
    centerId,
    memberId: req.user._id,
    ...req.body,
  })
  res.status(200).json(new ApiResponse(200, 'QR payment submitted', result))
})

export const getPendingBankTransfers = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.getPendingBankTransfers(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Pending transfers retrieved', result))
})

export const approveBankTransfer = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.approveBankTransfer({
    paymentId: req.params.id,
    centerId,
    ...req.body,
  })
  res.status(200).json(new ApiResponse(200, 'Transfer approved', result))
})

export const rejectBankTransfer = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.rejectBankTransfer({
    paymentId: req.params.id,
    centerId,
    ...req.body,
  })
  res.status(200).json(new ApiResponse(200, 'Transfer rejected', result))
})

export const getCenterPaymentMethods = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.getCenterPaymentMethods(centerId)
  res.status(200).json(new ApiResponse(200, 'Payment methods retrieved', result))
})

export const getStaffPendingPayments = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.getStaffPendingPayments(
    req.params.id, centerId, req.user
  )
  res.status(200).json(new ApiResponse(200, 'Pending payments retrieved', result))
})

export const approveQrPayment = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.approveQrPayment({
    paymentId: req.params.id,
    centerId,
    staffId  : req.user._id,
    ...req.body,
  })
  res.status(200).json(new ApiResponse(200, 'QR payment approved', result))
})

export const rejectQrPayment = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await paymentService.rejectQrPayment({
    paymentId: req.params.id,
    centerId,
    staffId  : req.user._id,
    ...req.body,
  })
  res.status(200).json(new ApiResponse(200, 'QR payment rejected', result))
})


// ─── Aliases ──────────────────────────────────────────────────────────────────
export const initiateBankTransfer = submitBankTransfer
export const verifyBankTransfer   = approveBankTransfer
export const applyPromo           = applyPromoCode
export const getPayments          = getPaymentHistory
export const getPayment           = getPaymentById
export const initiateQRPayment    = submitQrPayment

// ─── Stubs ────────────────────────────────────────────────────────────────────
export const uploadBankTransferProof = asyncHandler(async (_req, res) => {
  res.status(501).json({ message: 'uploadBankTransferProof not implemented' })
})

export const getInvoice = asyncHandler(async (_req, res) => {
  res.status(501).json({ message: 'getInvoice not implemented' })
})

export const uploadQRProof = asyncHandler(async (_req, res) => {
  res.status(501).json({ message: 'uploadQRProof not implemented' })
})
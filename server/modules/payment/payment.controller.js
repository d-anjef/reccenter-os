import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import * as paymentService from './payment.service.js'

export const initiateEsewa = asyncHandler(async (req, res) => {
  const { referenceType, referenceId, amount } = req.body
  const result = await paymentService.initiateEsewa({ centerId: req.tenant._id, memberId: req.user._id, referenceType, referenceId, amount })
  res.status(200).json(new ApiResponse(200, 'Esewa payment initiated', result))
})

export const verifyEsewa = asyncHandler(async (req, res) => {
  const result = await paymentService.verifyEsewa({ encodedData: req.body.encodedData, centerId: req.tenant._id })
  res.status(200).json(new ApiResponse(200, 'Payment verified', result))
})

export const initiateKhalti = asyncHandler(async (req, res) => {
  const { referenceType, referenceId, amount, description } = req.body
  const result = await paymentService.initiateKhalti({ centerId: req.tenant._id, memberId: req.user._id, referenceType, referenceId, amount, description })
  res.status(200).json(new ApiResponse(200, 'Khalti payment initiated', result))
})

export const verifyKhalti = asyncHandler(async (req, res) => {
  const result = await paymentService.verifyKhalti({ pidx: req.body.pidx, centerId: req.tenant._id })
  res.status(200).json(new ApiResponse(200, 'Payment verified', result))
})

export const confirmCash = asyncHandler(async (req, res) => {
  const payment = await paymentService.confirmCashPayment({ paymentId: req.params.id, centerId: req.tenant._id, staffId: req.user._id, amountReceived: req.body.amountReceived })
  res.status(200).json(new ApiResponse(200, 'Cash payment confirmed', payment))
})

export const applyPromo = asyncHandler(async (req, res) => {
  const { code, amount, facilityType } = req.body
  const result = await paymentService.applyPromoCode({ code, centerId: req.tenant._id, memberId: req.user._id, amount, facilityType })
  res.status(200).json(new ApiResponse(200, 'Promo applied', result))
})

export const getPayments = asyncHandler(async (req, res) => {
  const result = await paymentService.getPaymentHistory(req.user, req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Payment history retrieved', result))
})

export const getPayment = asyncHandler(async (req, res) => {
  const payment = await paymentService.getPaymentById(req.params.id, req.tenant._id, req.user)
  res.status(200).json(new ApiResponse(200, 'Payment retrieved', payment))
})

export const markRefunded = asyncHandler(async (req, res) => {
  const payment = await paymentService.markPaymentRefunded(req.params.id, req.tenant._id, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Payment marked as refunded', payment))
})

// ─── Bank Transfer ───────────────────────────────────────────
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'

export const initiateBankTransfer = asyncHandler(async (req, res) => {
  const { referenceType, referenceId, amount } = req.body
  const result = await paymentService.initiateBankTransfer({
    centerId: req.tenant._id,
    memberId: req.user._id,
    referenceType, referenceId, amount,
  })
  res.status(200).json(new ApiResponse(200, 'Bank transfer initiated', result))
})

export const uploadBankTransferProof = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Proof image is required')

  const { bankName, referenceNumber, notes } = req.body

  if (!bankName) throw new ApiError(400, 'Bank name is required')
  if (!referenceNumber) throw new ApiError(400, 'Reference number is required')

  // Upload to Cloudinary
  const result = await uploadBufferToCloudinary(req.file.buffer, 'bank-proofs', {
    public_id: 'proof_' + req.params.id,
    overwrite: true,
  })

  const payment = await paymentService.uploadBankTransferProof({
    paymentId      : req.params.id,
    centerId       : req.tenant._id,
    memberId       : req.user._id,
    proofUrl       : result.secure_url,
    bankName,
    referenceNumber,
    notes,
  })

  res.status(200).json(new ApiResponse(200, 'Proof uploaded successfully', payment))
})

export const getPendingBankTransfers = asyncHandler(async (req, res) => {
  const result = await paymentService.getPendingBankTransfers(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Pending transfers retrieved', result))
})

export const verifyBankTransfer = asyncHandler(async (req, res) => {
  const payment = await paymentService.verifyBankTransfer({
    paymentId: req.params.id,
    centerId : req.tenant._id,
    staffId  : req.user._id,
  })
  res.status(200).json(new ApiResponse(200, 'Bank transfer verified', payment))
})

export const rejectBankTransfer = asyncHandler(async (req, res) => {
  const payment = await paymentService.rejectBankTransfer({
    paymentId: req.params.id,
    centerId : req.tenant._id,
    staffId  : req.user._id,
    reason   : req.body.reason,
  })
  res.status(200).json(new ApiResponse(200, 'Bank transfer rejected', payment))
})

// ─── Payment Methods (public for member) ─────────────────────
export const getCenterPaymentMethods = asyncHandler(async (req, res) => {
  const result = await paymentService.getCenterPaymentMethods(req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Payment methods retrieved', result))
})

// ─── Invoice ─────────────────────────────────────────────────
export const getInvoice = asyncHandler(async (req, res) => {
  const result = await paymentService.generatePaymentInvoice(
    req.params.id, req.tenant._id, req.user
  )
  res.status(200).json(new ApiResponse(200, 'Invoice ready', result))
})

// ─── QR Payment (eSewa / Khalti personal number) ─────────────

export const initiateQRPayment = asyncHandler(async (req, res) => {
  const { referenceType, referenceId, amount, method } = req.body

  const result = await paymentService.initiateQRPayment({
    centerId     : req.tenant._id,
    memberId     : req.user._id,
    referenceType,
    referenceId,
    amount,
    method,       
  })

  res.status(200).json(new ApiResponse(200, 'QR payment initiated', result))
})

export const uploadQRProof = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Screenshot is required')

  const { transactionId, notes } = req.body

  const result = await uploadBufferToCloudinary(req.file.buffer, 'qr-proofs', {
    public_id: 'qr_proof_' + req.params.id,
    overwrite : true,
  })

  const payment = await paymentService.uploadQRProof({
    paymentId    : req.params.id,
    centerId     : req.tenant._id,
    memberId     : req.user._id,
    proofUrl     : result.secure_url,
    transactionId,
    notes,
  })

  res.status(200).json(new ApiResponse(200, 'Screenshot uploaded', payment))
})
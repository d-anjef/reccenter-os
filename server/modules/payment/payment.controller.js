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
import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse  from '../../utils/ApiResponse.js'
import ApiError     from '../../utils/ApiError.js'
import Center       from './center.model.js'
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} from '../../middleware/upload.middleware.js'

// ─── GET payment settings (owner) ────────────────────────────
export const getPaymentSettings = asyncHandler(async (req, res) => {
  const center = await Center.findById(req.tenant._id)
    .select('paymentConfig')
    .lean()

  if (!center) throw new ApiError(404, 'Center not found')

  res.status(200).json(
    new ApiResponse(200, 'Payment settings retrieved', center.paymentConfig || {})
  )
})

// ─── UPDATE payment settings (owner) ─────────────────────────
export const updatePaymentSettings = asyncHandler(async (req, res) => {
  const {
    cashEnabled,
    bankTransferEnabled,
    bankAccounts,
    esewaEnabled,
    esewaNumber,
    esewaName,
    khaltiEnabled,
    khaltiNumber,
    khaltiName,
  } = req.body

  const update = {}

  if (cashEnabled         !== undefined) update['paymentConfig.cashEnabled']        = cashEnabled
  if (bankTransferEnabled !== undefined) update['paymentConfig.bankTransferEnabled'] = bankTransferEnabled
  if (bankAccounts        !== undefined) update['paymentConfig.bankAccounts']        = bankAccounts
  if (esewaEnabled        !== undefined) update['paymentConfig.esewa.enabled']       = esewaEnabled
  if (esewaNumber         !== undefined) update['paymentConfig.esewa.number']        = esewaNumber
  if (esewaName           !== undefined) update['paymentConfig.esewa.name']          = esewaName
  if (khaltiEnabled       !== undefined) update['paymentConfig.khalti.enabled']      = khaltiEnabled
  if (khaltiNumber        !== undefined) update['paymentConfig.khalti.number']       = khaltiNumber
  if (khaltiName          !== undefined) update['paymentConfig.khalti.name']         = khaltiName

  const center = await Center.findByIdAndUpdate(
    req.tenant._id,
    { $set: update },
    { new: true }
  ).select('paymentConfig')

  if (!center) throw new ApiError(404, 'Center not found')

  res.status(200).json(
    new ApiResponse(200, 'Payment settings updated', center.paymentConfig)
  )
})

// ─── UPLOAD QR image (esewa | khalti) ────────────────────────
export const uploadPaymentQR = asyncHandler(async (req, res) => {
  const { type } = req.params

  if (!['esewa', 'khalti'].includes(type)) {
    throw new ApiError(400, 'Type must be esewa or khalti')
  }

  if (!req.file) throw new ApiError(400, 'QR image is required')

  // Delete old QR if exists
  const existing = await Center.findById(req.tenant._id)
    .select('paymentConfig')
    .lean()

  const oldQR = existing?.paymentConfig?.[type]?.qrImage
  if (oldQR) {
    try {
      // Extract public_id from Cloudinary URL
      const parts    = oldQR.split('/')
      const filename = parts[parts.length - 1].split('.')[0]
      const folder   = parts[parts.length - 2]
      await deleteFromCloudinary(`${folder}/${filename}`)
    } catch { /* non-critical */ }
  }

  // Upload new QR to Cloudinary
  const result = await uploadBufferToCloudinary(
    req.file.buffer,
    `payment-qr/${req.tenant._id}`,
    {
      public_id: `${type}_qr`,
      overwrite : true,
    }
  )

  await Center.findByIdAndUpdate(req.tenant._id, {
    $set: { [`paymentConfig.${type}.qrImage`]: result.secure_url },
  })

  res.status(200).json(
    new ApiResponse(200, 'QR image uploaded', { qrImage: result.secure_url })
  )
})

// ─── DELETE QR image ──────────────────────────────────────────
export const deletePaymentQR = asyncHandler(async (req, res) => {
  const { type } = req.params

  if (!['esewa', 'khalti'].includes(type)) {
    throw new ApiError(400, 'Type must be esewa or khalti')
  }

  const center = await Center.findById(req.tenant._id)
    .select('paymentConfig')
    .lean()

  if (!center) throw new ApiError(404, 'Center not found')

  const qrUrl = center?.paymentConfig?.[type]?.qrImage
  if (qrUrl) {
    try {
      const parts    = qrUrl.split('/')
      const filename = parts[parts.length - 1].split('.')[0]
      const folder   = parts[parts.length - 2]
      await deleteFromCloudinary(`${folder}/${filename}`)
    } catch { /* non-critical */ }
  }

  await Center.findByIdAndUpdate(req.tenant._id, {
    $set: { [`paymentConfig.${type}.qrImage`]: null },
  })

  res.status(200).json(new ApiResponse(200, 'QR image removed'))
})

// ─── ADD bank account ─────────────────────────────────────────
export const addBankAccount = asyncHandler(async (req, res) => {
  const { bankName, accountName, accountNumber, branch, ifscCode } = req.body

  if (!bankName || !accountName || !accountNumber) {
    throw new ApiError(400, 'bankName, accountName, and accountNumber are required')
  }

  const center = await Center.findByIdAndUpdate(
    req.tenant._id,
    {
      $push: {
        'paymentConfig.bankAccounts': {
          bankName,
          accountName,
          accountNumber,
          branch  : branch   || '',
          ifscCode: ifscCode || '',
          isActive: true,
        },
      },
    },
    { new: true }
  ).select('paymentConfig.bankAccounts')

  if (!center) throw new ApiError(404, 'Center not found')

  res.status(201).json(
    new ApiResponse(201, 'Bank account added', center.paymentConfig.bankAccounts)
  )
})

// ─── REMOVE bank account ──────────────────────────────────────
export const removeBankAccount = asyncHandler(async (req, res) => {
  const center = await Center.findByIdAndUpdate(
    req.tenant._id,
    {
      $pull: {
        'paymentConfig.bankAccounts': { _id: req.params.accountId },
      },
    },
    { new: true }
  ).select('paymentConfig.bankAccounts')

  if (!center) throw new ApiError(404, 'Center not found')

  res.status(200).json(
    new ApiResponse(200, 'Bank account removed', center.paymentConfig.bankAccounts)
  )
})

// ─── TOGGLE bank account active/inactive ─────────────────────
export const toggleBankAccount = asyncHandler(async (req, res) => {
  const { isActive } = req.body

  if (isActive === undefined) {
    throw new ApiError(400, 'isActive is required')
  }

  const center = await Center.findOneAndUpdate(
    {
      _id: req.tenant._id,
      'paymentConfig.bankAccounts._id': req.params.accountId,
    },
    {
      $set: {
        'paymentConfig.bankAccounts.$.isActive': isActive,
      },
    },
    { new: true }
  ).select('paymentConfig.bankAccounts')

  if (!center) throw new ApiError(404, 'Center or account not found')

  res.status(200).json(
    new ApiResponse(200, 'Bank account updated', center.paymentConfig.bankAccounts)
  )
})
import mongoose from 'mongoose'
import { PAYMENT_STATUS, PAYMENT_METHODS } from '../../constants/paymentStatus.js'

const paymentSchema = new mongoose.Schema(
  {
    centerId: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'Center',
      required: true,
    },
    memberId: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'User',
      required: true,
    },
    referenceType: {
      type    : String,
      enum    : ['booking', 'membership', 'daypass', 'ticket', 'enrollment', 'walkin'],
      required: true,
    },
    referenceId: {
      type    : mongoose.Schema.Types.ObjectId,
      required: true,
    },
    method: {
      type    : String,
      enum    : Object.values(PAYMENT_METHODS),
      required: true,
    },
    amount        : { type: Number, required: true, min: 0 },
    amountReceived: { type: Number, default: null },
    status: {
      type   : String,
      enum   : Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    gatewayRef     : { type: String, default: null },
    gatewayResponse: { type: mongoose.Schema.Types.Mixed, default: null },
    confirmedBy    : { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    confirmedAt    : { type: Date, default: null },
    invoiceUrl     : { type: String, default: null },
    receiptSent    : { type: Boolean, default: false },
    failureReason  : { type: String, default: null },
    vatAmount      : { type: Number, default: 0 },
    vatPercent     : { type: Number, default: 13 },

    // ─── Bank Transfer fields ──────────────────────────────
    bankTransferProof  : { type: String, default: null },
    bankReferenceNumber: { type: String, default: null },
    bankName           : { type: String, default: null },
    bankTransferNotes  : { type: String, default: null },
    verifiedBy         : { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt         : { type: Date, default: null },
    rejectionReason    : { type: String, default: null },
  },
  { timestamps: true }
)

paymentSchema.index({ centerId   : 1 })
paymentSchema.index({ memberId   : 1 })
paymentSchema.index({ status     : 1 })
paymentSchema.index({ centerId   : 1, status: 1 })
paymentSchema.index({ referenceId: 1 })
paymentSchema.index({ gatewayRef : 1 }, { sparse: true })
paymentSchema.index({ centerId   : 1, createdAt: -1 })

const Payment = mongoose.model('Payment', paymentSchema)
export default Payment
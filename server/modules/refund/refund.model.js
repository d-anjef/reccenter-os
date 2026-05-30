import mongoose from 'mongoose'

const refundSchema = new mongoose.Schema(
  {
    centerId : { type: mongoose.Schema.Types.ObjectId, ref: 'Center',  required: true },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null  },
    memberId : { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },

    requestReason: { type: String, trim: true, required: true },
    requestedAt  : { type: Date,   default: Date.now },

    status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },

    refundAmount: { type: Number, default: null },
    approvedBy  : { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    processedAt : { type: Date,   default: null },
    notes       : { type: String, trim: true, default: '' },
  },
  { timestamps: true }
)

refundSchema.index({ centerId : 1, status: 1 })
refundSchema.index({ memberId : 1 })
refundSchema.index({ paymentId: 1 })

const Refund = mongoose.model('Refund', refundSchema)
export default Refund
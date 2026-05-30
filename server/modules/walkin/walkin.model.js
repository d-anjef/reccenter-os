import mongoose from 'mongoose'

const walkinSchema = new mongoose.Schema(
  {
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center',   required: true },
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    createdBy : { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },

    name : { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },

    date     : { type: String, required: true },
    startTime: { type: String, required: true },
    endTime  : { type: String, required: true },

    paymentMethod: { type: String, enum: ['cash','esewa','khalti'], default: 'cash' },
    amountPaid   : { type: Number, required: true, min: 0 },
    sessionQrUrl : { type: String, default: null },
  },
  { timestamps: true }
)

walkinSchema.index({ centerId: 1 })
walkinSchema.index({ centerId: 1, date: 1 })

const WalkIn = mongoose.model('WalkIn', walkinSchema)
export default WalkIn
import mongoose from 'mongoose'
import crypto   from 'crypto'

const responseSchema = new mongoose.Schema(
  {
    name      : { type: String, required: true, trim: true },
    phone     : { type: String, default: null, trim: true },
    status    : { type: String, enum: ['yes', 'no', 'maybe'], required: true },
    respondedAt: { type: Date, default: Date.now },
    ipHash    : { type: String, default: null },
  },
  { _id: true }
)

const teamConfirmationSchema = new mongoose.Schema(
  {
    bookingId : { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center',  required: true },
    captainId : { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },

    shareToken: {
      type    : String,
      required: true,
      unique  : true,
      default : () => crypto.randomBytes(12).toString('base64url'),
    },

    targetCount: { type: Number, default: 10 },

    responses  : { type: [responseSchema], default: [] },

    expiresAt  : { type: Date, default: null },
    isActive   : { type: Boolean, default: true },
  },
  { timestamps: true }
)

teamConfirmationSchema.index({ shareToken: 1 })
teamConfirmationSchema.index({ bookingId : 1 })
teamConfirmationSchema.index({ captainId : 1 })

const TeamConfirmation = mongoose.model('TeamConfirmation', teamConfirmationSchema)
export default TeamConfirmation
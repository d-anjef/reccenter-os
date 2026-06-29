import mongoose from 'mongoose'

const waitlistSchema = new mongoose.Schema(
  {
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center',   required: true },
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    memberId  : { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },

    date     : { type: String, required: true },
    startTime: { type: String, required: true },
    endTime  : { type: String, required: true },

    status: {
      type   : String,
      enum   : ['waiting', 'offered', 'confirmed', 'expired', 'declined', 'cancelled'],
      default: 'waiting',
    },

    offeredAt        : { type: Date, default: null },
    offerExpiresAt   : { type: Date, default: null },
    confirmedAt      : { type: Date, default: null },
    declinedAt       : { type: Date, default: null },

    notifiedVia: {
      email: { type: Boolean, default: false },
      push : { type: Boolean, default: false },
    },

    priorityTier: {
      type   : String,
      enum   : ['trusted', 'average', 'new', 'high_risk'],
      default: 'new',
    },
  },
  { timestamps: true }
)

waitlistSchema.index({ centerId: 1 })
waitlistSchema.index({ facilityId: 1, date: 1, startTime: 1, status: 1 })
waitlistSchema.index({ memberId: 1, date: 1 })
waitlistSchema.index({ status: 1, offerExpiresAt: 1 })

waitlistSchema.index(
  { memberId: 1, facilityId: 1, date: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['waiting', 'offered'] },
    },
    name: 'unique_active_waitlist',
  }
)

const Waitlist = mongoose.model('Waitlist', waitlistSchema)
export default Waitlist
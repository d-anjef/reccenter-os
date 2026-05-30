import mongoose               from 'mongoose'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

const freezeHistorySchema = new mongoose.Schema(
  {
    startDate : { type: String, required: true },
    endDate   : { type: String, required: true },
    days      : { type: Number, required: true },
    reason    : { type: String, trim: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
  },
  { _id: false }
)

const membershipSchema = new mongoose.Schema(
  {
    centerId : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    memberId : { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    planId   : { type: mongoose.Schema.Types.ObjectId, ref: 'MembershipPlan', required: true },

    planName     : { type: String, required: true },
    planType     : { type: String, enum: ['monthly','quarterly','yearly'], required: true },
    facilityTypes: { type: [String], enum: ALL_FACILITY_TYPES, default: [] },

    startDate : { type: String, required: true },
    expiryDate: { type: String, required: true },

    status: {
      type   : String,
      enum   : ['active','expired','suspended','cancelled','frozen'],
      default: 'active',
    },

    paymentId : { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', default: null },
    amountPaid: { type: Number, required: true },

    isFrozen              : { type: Boolean, default: false },
    frozenUntil           : { type: String,  default: null  },
    freezeHistory         : { type: [freezeHistorySchema], default: [] },
    totalFrozenDaysThisYear: { type: Number,  default: 0    },

    renewedFrom       : { type: mongoose.Schema.Types.ObjectId, ref: 'Membership', default: null },
    expiryReminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
)

membershipSchema.index({ centerId  : 1 })
membershipSchema.index({ memberId  : 1 })
membershipSchema.index({ centerId  : 1, memberId: 1 })
membershipSchema.index({ status    : 1 })
membershipSchema.index({ expiryDate: 1, status: 1 })

const Membership = mongoose.model('Membership', membershipSchema)
export default Membership
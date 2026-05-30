import mongoose               from 'mongoose'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

const membershipPlanSchema = new mongoose.Schema(
  {
    centerId    : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    name        : { type: String, required: true, trim: true },
    description : { type: String, trim: true, default: '' },
    planType    : { type: String, enum: ['monthly','quarterly','yearly'], required: true },
    facilityTypes: { type: [String], enum: ALL_FACILITY_TYPES, required: true },
    price       : { type: Number, required: true, min: 0 },
    durationDays: { type: Number, default: null },
    maxFreezeDaysPerYear: { type: Number, default: 30 },
    isActive    : { type: Boolean, default: true },
    features    : { type: [String], default: [] },
  },
  { timestamps: true }
)

membershipPlanSchema.index({ centerId: 1 })
membershipPlanSchema.index({ centerId: 1, isActive: 1 })

const MembershipPlan = mongoose.model('MembershipPlan', membershipPlanSchema)
export default MembershipPlan
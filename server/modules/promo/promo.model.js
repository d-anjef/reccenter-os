import mongoose               from 'mongoose'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

const promoSchema = new mongoose.Schema(
  {
    centerId: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'Center',
      required: true,
    },
    code: {
      type     : String,
      required : true,
      uppercase: true,
      trim     : true,
    },
    type : {
      type   : String,
      enum   : ['percent', 'fixed'],
      default: 'percent',
    },
    value         : { type: Number, required: true, min: 0 },
    applicableTo  : {
      type   : [String],
      enum   : [...ALL_FACILITY_TYPES, 'all'],
      default: ['all'],
    },
    minAmount     : { type: Number, default: 0 },
    maxUses       : { type: Number, default: 100 },
    usedCount     : { type: Number, default: 0 },
    perMemberLimit: { type: Number, default: 1 },
    validFrom     : { type: String, required: true },
    validTo       : { type: String, required: true },
    isActive      : { type: Boolean, default: true },
  },
  { timestamps: true }
)

const promoUsageSchema = new mongoose.Schema(
  {
    promoId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Promo',   required: true },
    memberId : { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    usedAt   : { type: Date, default: Date.now },
  }
)

promoSchema.index({ centerId: 1 })
promoSchema.index({ centerId: 1, code: 1 }, { unique: true })
promoUsageSchema.index({ promoId: 1, memberId: 1 })

const Promo      = mongoose.model('Promo',      promoSchema)
const PromoUsage = mongoose.model('PromoUsage', promoUsageSchema)

export { PromoUsage }
export default Promo
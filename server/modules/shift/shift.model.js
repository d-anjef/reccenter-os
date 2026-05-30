import mongoose               from 'mongoose'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

const shiftSchema = new mongoose.Schema(
  {
    centerId     : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    staffId      : { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    date         : { type: String, required: true },
    startTime    : { type: String, required: true },
    endTime      : { type: String, required: true },
    facilityScope: { type: [String], enum: ALL_FACILITY_TYPES, default: [] },
    status       : { type: String, enum: ['scheduled','active','completed','cancelled'], default: 'scheduled' },
    clockedInAt  : { type: Date, default: null },
    clockedOutAt : { type: Date, default: null },
  },
  { timestamps: true }
)

shiftSchema.index({ centerId: 1, date: 1 })
shiftSchema.index({ staffId : 1, date: 1 })
shiftSchema.index({ centerId: 1, status: 1 })

const Shift = mongoose.model('Shift', shiftSchema)
export default Shift
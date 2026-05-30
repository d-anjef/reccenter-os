import mongoose               from 'mongoose'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

const pricingTierSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    from : { type: String, required: true },
    to   : { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const ticketPricingSchema = new mongoose.Schema(
  {
    category        : { type: String, enum: ['child','student','adult'], required: true },
    ageMin          : { type: Number, default: null },
    ageMax          : { type: Number, default: null },
    price           : { type: Number, required: true, min: 0 },
    requiresStudentId: { type: Boolean, default: false },
  },
  { _id: false }
)

const facilitySchema = new mongoose.Schema(
  {
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    name    : { type: String, required: true, trim: true },
    type    : { type: String, enum: ALL_FACILITY_TYPES, required: true },
    description: { type: String, trim: true, default: '' },
    images  : { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    capacity: { type: Number, required: true, min: 1 },

    operatingHoursOverride: {
      open : { type: String, default: null },
      close: { type: String, default: null },
    },

    slotDurationMinutes   : { type: Number, default: 60 },
    advanceBookingDays    : { type: Number, default: 7  },
    cancellationHours     : { type: Number, default: 2  },
    pricingTiers          : { type: [pricingTierSchema], default: [] },
    dayPassPrice          : { type: Number, default: null },
    ticketPricing         : { type: [ticketPricingSchema], default: [] },
    sessionDurationMinutes: { type: Number, default: 60 },

    classConfig: {
      defaultCapacity      : { type: Number, default: 20  },
      defaultPricePerSession: { type: Number, default: 0   },
      defaultDurationMinutes: { type: Number, default: 60  },
    },

    defaultInstructorId: {
      type   : mongoose.Schema.Types.ObjectId,
      ref    : 'User',
      default: null,
    },
  },
  { timestamps: true }
)

facilitySchema.index({ centerId: 1 })
facilitySchema.index({ centerId: 1, type: 1 })
facilitySchema.index({ centerId: 1, isActive: 1 })

const Facility = mongoose.model('Facility', facilitySchema)
export default Facility
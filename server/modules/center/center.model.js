import mongoose from 'mongoose'

const centerSchema = new mongoose.Schema(
  {
    name       : { type: String, required: true, trim: true },
    slug       : { type: String, required: true, unique: true, lowercase: true, trim: true },
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email      : { type: String, trim: true, lowercase: true },
    phone      : { type: String, trim: true },
    address    : { type: String, trim: true },
    city       : { type: String, trim: true },
    country    : { type: String, default: 'Nepal' },
    enabledFacilities: { type: [String], default: [] },
    operatingHours: {
      default: {
        open : { type: String, default: '06:00' },
        close: { type: String, default: '22:00' },
      },
      weeklySchedule: {
        MON: { open: String, close: String },
        TUE: { open: String, close: String },
        WED: { open: String, close: String },
        THU: { open: String, close: String },
        FRI: { open: String, close: String },
        SAT: { open: String, close: String },
        SUN: { open: String, close: String },
      },
      overrides: [
        {
          date  : String,
          closed: Boolean,
          open  : String,
          close : String,
          reason: String,
        },
      ],
    },
    branding: {
      logo        : { type: String, default: null },
      favicon     : { type: String, default: null },
      primaryColor: { type: String, default: '#0f766e' },
      tagline     : String,
      ga4Id       : String,
      metaPixelId : String,
    },
    customDomain        : { type: String, default: null },
    customDomainVerified: { type: Boolean, default: false },
    refundPolicy: {
      fullRefundHoursBefore   : { type: Number, default: 24   },
      partialRefundHoursBefore: { type: Number, default: 2    },
      partialRefundPercent    : { type: Number, default: 50   },
      noRefundAfterStart      : { type: Boolean, default: true },
    },
    subscriptionPlan  : { type: String, enum: ['basic','pro','enterprise'], default: 'basic'  },
    subscriptionStatus: { type: String, enum: ['active','grace','suspended','cancelled'], default: 'active' },
    nextBillingDate   : { type: Date, default: null },
    isActive          : { type: Boolean, default: true },
  },
  { timestamps: true }
)

centerSchema.index({ customDomain: 1 })
centerSchema.index({ ownerUserId: 1 })
centerSchema.index({ subscriptionStatus: 1 })

const Center = mongoose.model('Center', centerSchema)
export default Center

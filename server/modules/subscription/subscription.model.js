import mongoose from 'mongoose'

const subscriptionSchema = new mongoose.Schema(
  {
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center',
      required: true,
      unique: true,
    },

    plan: {
      type: String,
      enum: ['basic', 'pro', 'enterprise'],
      default: 'basic',
    },

    status: {
      type: String,
      enum: ['active', 'grace', 'suspended', 'cancelled'],
      default: 'active',
    },

    billingCycleMonths: { type: Number, default: 1 },

    currentPeriodStart: {
      type: Date,
      required: true,
    },

    currentPeriodEnd: {
      type: Date,
      required: true,
    },

    gracePeriodEndDate: {
      type: Date,
      default: null,
    },

    limits: {
      maxMembers: { type: Number, default: 100 },
      maxFacilities: { type: Number, default: 3 },
      smsQuota: { type: Number, default: 500 },
      analyticsDepth: { type: String, default: 'basic' },
      customDomain: { type: Boolean, default: false },
    },

    // Payment Configuration
    paymentConfig: {
      khalti: {
        enabled: { type: Boolean, default: false },
        publicKey: { type: String, default: null },
        secretKey: { type: String, default: null },
      },

      esewa: {
        enabled: { type: Boolean, default: false },
        merchantCode: { type: String, default: null },
        secretKey: { type: String, default: null },
      },

      bankTransferEnabled: {
        type: Boolean,
        default: true,
      },

      bankAccounts: [
        {
          bankName: {
            type: String,
            required: true,
          },

          accountName: {
            type: String,
            required: true,
          },

          accountNumber: {
            type: String,
            required: true,
          },

          branch: {
            type: String,
            default: '',
          },

          isActive: {
            type: Boolean,
            default: true,
          },
        },
      ],

      cashEnabled: {
        type: Boolean,
        default: true,
      },
    },

    invoices: [
      {
        invoiceNumber: String,
        amount: Number,
        vatAmount: Number,
        paidAt: Date,
        invoiceUrl: String,
      },
    ],

    cancelledAt: {
      type: Date,
      default: null,
    },

    cancelReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
)

subscriptionSchema.index({ centerId: 1 }, { unique: true })
subscriptionSchema.index({ status: 1 })
subscriptionSchema.index({ currentPeriodEnd: 1, status: 1 })

const Subscription = mongoose.model('Subscription', subscriptionSchema)

export default Subscription
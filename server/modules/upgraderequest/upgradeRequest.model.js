// server/modules/upgradeRequest/upgradeRequest.model.js

import mongoose from 'mongoose'

const upgradeRequestSchema = new mongoose.Schema(
  {
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center',
      required: true,
      index: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    currentPlan: {
      type: String,
      enum: ['trial', 'starter', 'pro', 'enterprise'],
      required: true,
    },
    requestedPlan: {
      type: String,
      enum: ['starter', 'pro', 'enterprise'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['bank_transfer', 'khalti', 'esewa'],
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      trim: true,
    },
    proofUrl: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: Date,
    rejectionReason: String,
  },
  { timestamps: true }
)

upgradeRequestSchema.index({ centerId: 1, status: 1 })
upgradeRequestSchema.index({ createdAt: -1 })

export default mongoose.model('UpgradeRequest', upgradeRequestSchema)
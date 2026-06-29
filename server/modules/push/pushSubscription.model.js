import mongoose from 'mongoose'

const pushSubscriptionSchema = new mongoose.Schema(
  {
    userId    : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', default: null },
    endpoint  : { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth  : { type: String, required: true },
    },
    userAgent : { type: String, default: null },
    lastUsedAt: { type: Date,   default: Date.now },
  },
  { timestamps: true }
)

pushSubscriptionSchema.index({ userId: 1 })
pushSubscriptionSchema.index({ centerId: 1 })

const PushSubscription = mongoose.model('PushSubscription', pushSubscriptionSchema)
export default PushSubscription
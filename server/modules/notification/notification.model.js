import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    centerId   : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', default: null },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },

    type: {
      type    : String,
      enum    : [
        'booking_confirmed','booking_cancelled','booking_reminder',
        'payment_received','membership_expiry','membership_frozen',
        'class_reminder','waitlist_promoted','refund_processed',
        'password_reset','general',
      ],
      required: true,
    },

    title    : { type: String, required: true, trim: true },
    message  : { type: String, required: true, trim: true },
    actionUrl: { type: String, default: null },
    isRead   : { type: Boolean, default: false },
    readAt   : { type: Date,    default: null  },

    channels: {
      email   : { type: Boolean, default: false },
      sms     : { type: Boolean, default: false },
      whatsapp: { type: Boolean, default: false },
      inApp   : { type: Boolean, default: true  },
    },
  },
  { timestamps: true }
)

notificationSchema.index({ recipientId: 1, isRead: 1 })
notificationSchema.index({ recipientId: 1, createdAt: -1 })
notificationSchema.index({ centerId   : 1 })

const Notification = mongoose.model('Notification', notificationSchema)
export default Notification
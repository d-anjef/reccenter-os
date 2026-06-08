// server/modules/notification/notification.model.js

import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
    },
    type: {
      type: String,
      required: true,
      enum: [
        "booking_confirmed",
        "booking_cancelled",
        "payment_received",
        "payment_rejected",
        "bank_transfer_approved",
        "bank_transfer_rejected",
        "event_tomorrow",
        "membership_expiring",
        "membership_expired",
        "subscription_overdue",
        "subscription_suspended",
        "recurring_generated",
      ],
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: String,       // frontend route to navigate to on click
    isRead: { type: Boolean, default: false },
    readAt: Date,
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
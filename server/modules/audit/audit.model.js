// server/modules/audit/audit.model.js

import mongoose from "mongoose";

const auditSchema = new mongoose.Schema(
  {
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      index: true,
    },
    actor: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      name: String,
      role: String,
    },
    action: {
      type: String,
      required: true,
      enum: [
        "CENTER_SUSPENDED",
        "CENTER_REACTIVATED",
        "SUBSCRIPTION_UPGRADED",
        "SUBSCRIPTION_CANCELLED",
        "PAYMENT_CONFIG_CHANGED",
        "BANK_TRANSFER_APPROVED",
        "BANK_TRANSFER_REJECTED",
        "OWNER_IMPERSONATED",
        "DOMAIN_VERIFIED",
        "DOMAIN_REMOVED",
        "FACILITY_LIMIT_ENFORCED",
        "STAFF_LIMIT_ENFORCED",
        'USER_SUSPENDED',
    'USER_ACTIVATED',
    'USER_DELETED',
    'CENTER_DELETED',
    'BROADCAST_SENT',
    'BULK_EXPORT',
      ],
    },
    target: String,
    targetId: mongoose.Schema.Types.ObjectId,
    metadata: mongoose.Schema.Types.Mixed,
    ip: String,
    userAgent: String,
  },
  { timestamps: true }
);

export default mongoose.model("AuditLog", auditSchema);
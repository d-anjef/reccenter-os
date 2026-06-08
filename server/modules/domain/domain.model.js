// server/modules/domain/domain.model.js

import mongoose from "mongoose";

const domainSchema = new mongoose.Schema(
  {
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      required: true,
      unique: true,
    },
    domain: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    verificationToken: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "verified", "failed"],
      default: "pending",
    },
    verifiedAt: Date,
    lastCheckedAt: Date,
    failReason: String,
  },
  { timestamps: true }
);

export default mongoose.model("Domain", domainSchema);
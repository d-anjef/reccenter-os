// server/modules/subscription/subscription.model.js

import mongoose from "mongoose";

export const PLAN_CONFIG = {
  trial: {
    name: "Trial",
    price: 0,
    maxFacilities: 2,
    maxStaff: 3,
    analyticsAccess: false,
    customDomain: false,
  },
  starter: {
    name: "Starter",
    price: 3000,
    maxFacilities: 3,
    maxStaff: 5,
    analyticsAccess: false,
    customDomain: false,
  },
  pro: {
    name: "Pro",
    price: 7000,
    maxFacilities: 10,
    maxStaff: 15,
    analyticsAccess: true,
    customDomain: true,
  },
  enterprise: {
    name: "Enterprise",
    price: 15000,
    maxFacilities: 999,
    maxStaff: 999,
    analyticsAccess: true,
    customDomain: true,
  },
};

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: "NPR" },
  status: {
    type: String,
    enum: ["paid", "unpaid", "void"],
    default: "unpaid",
  },
  issuedAt: { type: Date, default: Date.now },
  paidAt: Date,
  paymentMethod: String,
  transactionId: String,
  downloadUrl: String,
  billingPeriod: {
    start: Date,
    end: Date,
  },
});

const subscriptionSchema = new mongoose.Schema(
  {
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Center",
      required: true,
      unique: true,
    },
    plan: {
      type: String,
      enum: ["trial", "starter", "pro", "enterprise"],
      default: "trial",
    },
    status: {
      type: String,
      enum: ["trialing", "active", "overdue", "suspended", "cancelled"],
      default: "trialing",
    },
    trialEndsAt: {
      type: Date,
      default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    currentPeriodStart: Date,
    currentPeriodEnd: Date,
    gracePeriodEndsAt: Date,
    cancelledAt: Date,
    limits: {
      maxFacilities: { type: Number, default: 2 },
      maxStaff: { type: Number, default: 3 },
      analyticsAccess: { type: Boolean, default: false },
      customDomain: { type: Boolean, default: false },
    },
    invoices: [invoiceSchema],
    lastModifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

subscriptionSchema.virtual("isAccessible").get(function () {
  return ["trialing", "active", "overdue"].includes(this.status);
});

subscriptionSchema.virtual("graceDaysRemaining").get(function () {
  if (!this.gracePeriodEndsAt) return null;
  const diff = this.gracePeriodEndsAt - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
});

subscriptionSchema.virtual("trialDaysRemaining").get(function () {
  if (!this.trialEndsAt) return null;
  const diff = this.trialEndsAt - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
});

subscriptionSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Subscription", subscriptionSchema);
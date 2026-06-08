// server/modules/notification/notification.service.js

import Notification from "./notification.model.js";

export async function createNotification({
  userId,
  centerId,
  type,
  title,
  message,
  link,
  metadata,
}) {
  return Notification.create({
    userId,
    centerId,
    type,
    title,
    message,
    link,
    metadata,
  });
}

export async function getMyNotifications(userId, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments({ userId }),
    Notification.countDocuments({ userId, isRead: false }),
  ]);

  return { notifications, total, unreadCount, page, totalPages: Math.ceil(total / limit) };
}

export async function markAsRead(userId, notificationId) {
  return Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
}

export async function markAllAsRead(userId) {
  return Notification.updateMany(
    { userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
}

export async function getUnreadCount(userId) {
  return Notification.countDocuments({ userId, isRead: false });
}

// Called from booking.service, payment.service etc
export async function notifyBookingConfirmed(userId, centerId, bookingId) {
  return createNotification({
    userId,
    centerId,
    type: "booking_confirmed",
    title: "Booking Confirmed ✅",
    message: "Your booking has been confirmed successfully.",
    link: `/member/bookings/${bookingId}`,
    metadata: { bookingId },
  });
}

export async function notifyPaymentRejected(userId, centerId, paymentId) {
  return createNotification({
    userId,
    centerId,
    type: "payment_rejected",
    title: "Bank Transfer Rejected ❌",
    message: "Your bank transfer proof was rejected. Please re-upload.",
    link: `/member/bookings`,
    metadata: { paymentId },
  });
}

export async function notifyMembershipExpiring(userId, centerId, daysLeft) {
  return createNotification({
    userId,
    centerId,
    type: "membership_expiring",
    title: "Membership Expiring Soon ⚠️",
    message: `Your membership expires in ${daysLeft} days. Renew now to keep access.`,
    link: `/member/memberships`,
    metadata: { daysLeft },
  });
}

export async function notifySubscriptionOverdue(userId, centerId, graceDaysRemaining) {
  return createNotification({
    userId,
    centerId,
    type: "subscription_overdue",
    title: "Subscription Payment Overdue ⚠️",
    message: `Platform subscription payment is overdue. ${graceDaysRemaining} days until suspension.`,
    link: `/owner/billing`,
    metadata: { graceDaysRemaining },
  });
}
import {
  sendBookingConfirmationEmail,
  sendBookingConfirmedPaymentDueEmail,
  sendPaymentReceiptEmail,
} from '../../shared/email/email.service.js'
import { sendSms } from '../../shared/sms/sms.service.js'
import User from '../user/user.model.js'
import Facility from '../facility/facility.model.js'
import Center from '../center/center.model.js'

/**
 * Send booking notification to member.
 *
 * @param {Object} booking - Booking document
 * @param {Object} payment - Optional payment document (sends receipt too)
 * @param {Object} options - { paymentStillDue: bool } — sends different email if true
 */
export const sendBookingNotification = async (booking, payment = null, options = {}) => {
  const { paymentStillDue = false } = options

  try {
    const [member, facility, center] = await Promise.all([
      User.findById(booking.memberId).lean(),
      Facility.findById(booking.facilityId).lean(),
      Center.findById(booking.centerId).lean(),
    ])

    if (!member || !facility || !center) return

    // ── Build base booking data ──
    const bookingData = {
      _id          : booking._id,
      facilityName : facility.name,
      date         : booking.date,
      startTime    : booking.startTime,
      endTime      : booking.endTime,
      amountPaid   : booking.amountPaid,
      amountDue    : booking.remainingAmount ?? 0,
      paymentMethod: booking.paymentMethod,
    }

    // ── Email ──
    if (member.email && member.notificationPrefs?.email !== false) {
      if (paymentStillDue) {
        // Booking confirmed but cash still owed
        await sendBookingConfirmedPaymentDueEmail(
          member.email,
          member.name,
          bookingData
        )
      } else {
        // Normal confirmation (fully paid)
        await sendBookingConfirmationEmail(
          member.email,
          member.name,
          bookingData
        )
      }
    }

    // ── SMS ──
    if (member.phone && member.notificationPrefs?.sms !== false) {
      const smsText = paymentStillDue
        ? `${center.name}: Booking confirmed for ${facility.name} on ${booking.date} at ${booking.startTime}. Rs ${bookingData.amountDue} due at venue. Booking ID: ${booking._id}`
        : `${center.name}: Booking confirmed for ${facility.name} on ${booking.date} at ${booking.startTime}. Amount: Rs ${booking.amountPaid}. Booking ID: ${booking._id}`

      await sendSms(member.phone, smsText)
    }

    // ── Payment receipt (only if actually paid) ──
    if (payment && member.email && !paymentStillDue) {
      await sendPaymentReceiptEmail(member.email, member.name, payment)
    }

    booking.notificationSent = true
    await booking.save()
  } catch (error) {
    console.error('Notification failed for booking', booking._id, ':', error.message)
  }
}

export const sendMembershipNotification = async (membership, member, center) => {
  try {
    if (!member.email) return

    const emailData = {
      userName  : member.name,
      planName  : membership.planName,
      startDate : membership.startDate,
      expiryDate: membership.expiryDate,
      amount    : membership.amountPaid,
      centerName: center.name,
    }

    await sendBookingConfirmationEmail(member.email, member.name, {
      _id          : membership._id,
      facilityName : emailData.planName,
      date         : emailData.startDate,
      startTime    : 'All Day',
      endTime      : 'Access',
      amountPaid   : emailData.amount,
      paymentMethod: 'membership',
    })

    if (member.phone && member.notificationPrefs?.sms !== false) {
      const smsText = `${center.name}: Your ${membership.planName} membership is now active until ${membership.expiryDate}. Welcome!`
      await sendSms(member.phone, smsText)
    }
  } catch (error) {
    console.error('Membership notification failed:', error.message)
  }
}
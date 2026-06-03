import {
  sendBookingConfirmationEmail,
  sendPaymentReceiptEmail,
} from '../../shared/email/email.service.js'
import { sendSms } from '../../shared/sms/sms.service.js'
import User from '../user/user.model.js'
import Facility from '../facility/facility.model.js'
import Center from '../center/center.model.js'

export const sendBookingNotification = async (booking, payment = null) => {
  try {
    const [member, facility, center] = await Promise.all([
      User.findById(booking.memberId).lean(),
      Facility.findById(booking.facilityId).lean(),
      Center.findById(booking.centerId).lean(),
    ])

    if (!member || !facility || !center) return

    const bookingData = {
      _id: booking._id,
      facilityName: facility.name,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
      amountPaid: booking.amountPaid,
      paymentMethod: booking.paymentMethod,
    }

    if (member.email && member.notificationPrefs?.email !== false) {
      await sendBookingConfirmationEmail(member.email, member.name, bookingData)
    }

    if (member.phone && member.notificationPrefs?.sms !== false) {
      const smsText = `${center.name}: Booking confirmed for ${facility.name} on ${booking.date} at ${booking.startTime}. Amount: Rs ${booking.amountPaid}. Booking ID: ${booking._id}`
      await sendSms(member.phone, smsText)
    }

    if (payment && member.email) {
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
      userName: member.name,
      planName: membership.planName,
      startDate: membership.startDate,
      expiryDate: membership.expiryDate,
      amount: membership.amountPaid,
      centerName: center.name,
    }

    const html = `
      <h2>Membership Activated</h2>
      <p>Dear ${emailData.userName},</p>
      <p>Your <strong>${emailData.planName}</strong> membership has been activated at ${emailData.centerName}.</p>
      <p><strong>Valid From:</strong> ${emailData.startDate}</p>
      <p><strong>Valid Until:</strong> ${emailData.expiryDate}</p>
      <p><strong>Amount Paid:</strong> Rs ${emailData.amount}</p>
      <p>Thank you for choosing us!</p>
    `

    await sendBookingConfirmationEmail(member.email, member.name, {
      _id: membership._id,
      facilityName: emailData.planName,
      date: emailData.startDate,
      startTime: 'All Day',
      endTime: 'Access',
      amountPaid: emailData.amount,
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
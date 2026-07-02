import resendClient from '../../config/resend.js'
import { renderEmail }     from './lib/emailLayout.js'
import { buildTenantUrl, buildPlatformUrl } from './lib/buildTenantUrl.js'
import { Heading, Paragraph, Button, DetailBox, Callout, Divider } from './lib/emailComponents.js'

import bookingConfirmedTemplate    from './templates/bookingConfirmed.js'
import dayBeforeReminderTemplate   from './templates/dayBeforeReminder.js'
import fourHourReminderTemplate    from './templates/fourHourReminder.js'
import thirtyMinReminderTemplate   from './templates/thirtyMinReminder.js'
import waitlistJoinedTemplate      from './templates/waitlistJoined.js'
import waitlistOfferTemplate       from './templates/waitlistOffer.js'
import waitlistBroadcastTemplate   from './templates/waitlistBroadcast.js'
import memberApprovedTemplate      from './templates/memberApproved.js'
import noShowTemplate              from './templates/noShow.js'
import verifyEmailTemplate         from './templates/verifyEmail.js'
import passwordResetTemplate       from './templates/passwordReset.js'
import bookingPaymentDueTemplate   from './templates/bookingPaymentDue.js'
import bookingAutoCancelledTemplate from './templates/bookingAutoCancelled.js'
import paymentReceiptTemplate      from './templates/paymentReceipt.js'
import staffCredentialsTemplate from './templates/staffCredentials.js'
import upgradeRequestReceivedTemplate from './templates/upgradeRequestReceived.js'
import upgradeRequestSuperadminTemplate from './templates/upgradeRequestSuperadmin.js'
import upgradeApprovedTemplate from './templates/upgradeApproved.js'
import upgradeRejectedTemplate from './templates/upgradeRejected.js'
import subscriptionInvoiceTemplate from './templates/subscriptionInvoice.js'
import bookingCancelledTemplate      from './templates/bookingCancelled.js'
import ownerBookingCancelledTemplate from './templates/ownerBookingCancelled.js'
import ownerNewBookingTemplate       from './templates/ownerNewBooking.js'
import broadcastTemplate from './templates/broadcast.js'
import recurringBookingConfirmedTemplate from './templates/recurringBookingConfirmed.js'
import paymentReceivedTemplate from './templates/paymentReceived.js'

const PLATFORM_FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'noreply@reccenteros.xyz'
const PLATFORM_REPLY_TO   = process.env.RESEND_REPLY_TO   ?? 'support@reccenteros.xyz'
const PLATFORM_NAME       = 'RecCenterOS'

const buildFromAddress = (tenant) => {
  const tenantName = tenant?.name ?? PLATFORM_NAME
  const cleaned    = tenantName.replace(/[<>"]/g, '').slice(0, 50)
  return `${cleaned} <${PLATFORM_FROM_EMAIL}>`
}

const buildReplyTo = (tenant) =>
  tenant?.email ?? PLATFORM_REPLY_TO

const sendEmail = async ({ to, subject, html, from, replyTo }) => {
  try {
    const result = await resendClient.emails.send({
      from    : from    ?? `${PLATFORM_NAME} <${PLATFORM_FROM_EMAIL}>`,
      to      : Array.isArray(to) ? to : [to],
      subject,
      html,
      reply_to: replyTo ?? PLATFORM_REPLY_TO,
    })

    if (result?.error) {
      console.error('[Email] Send failed to', to, ':', result.error.message ?? result.error)
      throw new Error(result.error.message ?? 'Email send failed')
    }

    const messageId = result?.data?.id ?? result?.id ?? 'unknown'
    console.log('[Email] Sent to:', to, '| ID:', messageId, '| Subject:', subject)
    return result
  } catch (error) {
    console.error('[Email] Send error to', to, ':', error.message)
    throw error
  }
}

const sendTenantEmail = async ({ to, subject, body, tenant }) => {
  const html = renderEmail({ subject, body, tenant })
  return sendEmail({
    to,
    subject,
    html,
    from   : buildFromAddress(tenant),
    replyTo: buildReplyTo(tenant),
  })
}

export const sendBookingConfirmationEmail = async ({ to, memberName, booking, tenant }) => {
  let qrImageUrl = null

  if (booking?.ticketQr?.uuid) {
    try {
      const { generateQrImageUrl } = await import('../../modules/booking/ticketQr.service.js')
      qrImageUrl = await generateQrImageUrl(booking.ticketQr.uuid, booking._id)
    } catch { /* ok */ }
  }

  const { subject, body } = bookingConfirmedTemplate({ memberName, booking, tenant, qrImageUrl })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendPaymentReceivedEmail = async ({ to, memberName, booking, payment, tenant }) => {
  let qrImageUrl = null

  if (booking?.ticketQr?.uuid) {
    try {
      const { generateQrImageUrl } = await import('../../modules/booking/ticketQr.service.js')
      qrImageUrl = await generateQrImageUrl(booking.ticketQr.uuid, booking._id)
    } catch { /* ok */ }
  }

  const { subject, body } = paymentReceivedTemplate({ memberName, booking, payment, tenant, qrImageUrl })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendBookingConfirmedPaymentDueEmail = ({ to, memberName, booking, tenant }) => {
  const { subject, body } = bookingPaymentDueTemplate({ memberName, booking, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendBookingAutoCancelledEmail = ({ to, memberName, booking, tenant }) => {
  const { subject, body } = bookingAutoCancelledTemplate({ memberName, booking, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendDayBeforeReminderEmail = ({ to, memberName, booking, tenant }) => {
  const { subject, body } = dayBeforeReminderTemplate({ memberName, booking, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendFourHourReminderEmail = ({ to, memberName, booking, tenant }) => {
  const { subject, body } = fourHourReminderTemplate({ memberName, booking, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendThirtyMinReminderEmail = ({ to, memberName, booking, tenant }) => {
  const { subject, body } = thirtyMinReminderTemplate({ memberName, booking, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendNoShowEmail = ({ to, memberName, booking, tenant }) => {
  const { subject, body } = noShowTemplate({ memberName, booking, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendWaitlistJoinedEmail = ({ to, memberName, facility, date, startTime, endTime, tenant }) => {
  const { subject, body } = waitlistJoinedTemplate({ memberName, facility, date, startTime, endTime, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendWaitlistOfferEmail = ({ to, memberName, facility, date, startTime, endTime, offerExpiresAt, offerWindowMins, tenant }) => {
  const { subject, body } = waitlistOfferTemplate({ memberName, facility, date, startTime, endTime, offerExpiresAt, offerWindowMins, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendWaitlistBroadcastEmail = ({ to, memberName, facility, date, startTime, endTime, tenant }) => {
  const { subject, body } = waitlistBroadcastTemplate({ memberName, facility, date, startTime, endTime, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendMemberApprovedEmail = ({ to, memberName, username, tenant }) => {
  const { subject, body } = memberApprovedTemplate({ memberName, username, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendVerificationOtpEmail = ({ to, userName, otpCode, tenant }) => {
  const { subject, body } = verifyEmailTemplate({ userName, otpCode, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendPasswordResetEmail = ({ to, userName, resetLink, tenant }) => {
  const { subject, body } = passwordResetTemplate({ userName, resetLink, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendPaymentReceiptEmail = ({ to, memberName, payment, booking, tenant }) => {
  const { subject, body } = paymentReceiptTemplate({ memberName, payment, booking, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendStaffCredentialsEmail = ({ to, ownerName, companyName, credentialsHtml, tempPassword, tenant }) => {
  const { subject, body } = staffCredentialsTemplate({ ownerName, companyName, credentialsHtml, tempPassword, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendMemberWelcomeEmail = (to, userName, qrCodeUrl, centerName) => {
  console.log('[Email] sendMemberWelcomeEmail called — not yet migrated')
  return Promise.resolve()
}

export const sendMembershipExpiryEmail = (to, userName, membership) => {
  console.log('[Email] sendMembershipExpiryEmail called — not yet migrated')
  return Promise.resolve()
}

export const sendRefundConfirmationEmail = (to, userName, refund) => {
  console.log('[Email] sendRefundConfirmationEmail called — not yet migrated')
  return Promise.resolve()
}

export const sendMemberTempPasswordEmail = (to, data) => {
  console.log('[Email] sendMemberTempPasswordEmail called — not yet migrated')
  return Promise.resolve()
}

export const sendUpgradeRequestEmail = ({ ownerEmail, ownerName, centerName, currentPlan, requestedPlan, amount, transactionId, tenant }) => {
  const { subject, body } = upgradeRequestReceivedTemplate({
    ownerName, centerName, currentPlan, requestedPlan, amount, transactionId, tenant,
  })
  return sendTenantEmail({ to: ownerEmail, subject, body, tenant })
}

export const sendUpgradeRequestSuperadminEmail = ({ to, centerName, ownerName, ownerEmail, currentPlan, requestedPlan, amount, paymentMethod, transactionId, proofUrl }) => {
  const { subject, body } = upgradeRequestSuperadminTemplate({
    centerName, ownerName, ownerEmail, currentPlan, requestedPlan, amount, paymentMethod, transactionId, proofUrl,
  })
  const html = renderEmail({ subject, body, tenant: null })
  return sendEmail({ to, subject, html })
}

export const sendUpgradeApprovedEmail = ({ ownerEmail, ownerName, centerName, newPlan, amount, invoiceUrl, tenant }) => {
  const { subject, body } = upgradeApprovedTemplate({
    ownerName, centerName, newPlan, amount, invoiceUrl, tenant,
  })
  return sendTenantEmail({ to: ownerEmail, subject, body, tenant })
}

export const sendUpgradeRejectedEmail = ({ ownerEmail, ownerName, centerName, requestedPlan, reason, tenant }) => {
  const { subject, body } = upgradeRejectedTemplate({
    ownerName, centerName, requestedPlan, reason, tenant,
  })
  return sendTenantEmail({ to: ownerEmail, subject, body, tenant })
}

export const sendSubscriptionInvoiceEmail = ({ to, ownerName, centerName, invoiceNumber, plan, amount, periodStart, periodEnd, invoiceUrl, tenant }) => {
  const { subject, body } = subscriptionInvoiceTemplate({
    ownerName, centerName, invoiceNumber, plan, amount, periodStart, periodEnd, invoiceUrl, tenant,
  })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendBookingCancelledEmail = ({ to, memberName, booking, reason, isEmergency, tenant }) => {
  const { subject, body } = bookingCancelledTemplate({ memberName, booking, reason, isEmergency, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendOwnerBookingCancelledEmail = ({ to, recipientName, memberName, memberPhone, booking, reason, isEmergency, tenant }) => {
  const { subject, body } = ownerBookingCancelledTemplate({
    recipientName, memberName, memberPhone, booking, reason, isEmergency, tenant,
  })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendOwnerNewBookingEmail = ({ to, recipientName, memberName, memberPhone, memberEmail, booking, paymentMethod, status, tenant }) => {
  const { subject, body } = ownerNewBookingTemplate({
    recipientName, memberName, memberPhone, memberEmail, booking, paymentMethod, status, tenant,
  })
  return sendTenantEmail({ to, subject, body, tenant })
}

export const sendBroadcastEmail = ({ to, memberName, subject, message, senderName, tenant }) => {
  const { subject: emailSubject, body } = broadcastTemplate({ memberName, subject, message, senderName, tenant })
  return sendTenantEmail({ to, subject: emailSubject, body, tenant })
}

export const sendRecurringBookingConfirmedEmail = ({ to, memberName, parentBooking, sessions, tenant }) => {
  const { subject, body } = recurringBookingConfirmedTemplate({ memberName, parentBooking, sessions, tenant })
  return sendTenantEmail({ to, subject, body, tenant })
}

export { sendEmail, sendTenantEmail }
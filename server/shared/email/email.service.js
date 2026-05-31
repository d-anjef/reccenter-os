import fs   from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import resendClient from '../../config/resend.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'noreply@anjef.com.np'
const REPLY_TO   = process.env.RESEND_REPLY_TO   ?? 'support@anjef.com.np'
const APP_NAME   = 'RecCenter'

/**
 * Reads an HTML email template and replaces {{placeholder}} tokens.
 */
const loadTemplate = (templateName, variables = {}) => {
  const templatePath = path.join(__dirname, 'templates', templateName)

  if (!fs.existsSync(templatePath)) {
    console.warn('Email template not found:', templateName)
    return '<p>' + (variables.OTP_CODE ?? variables.RESET_LINK ?? 'Email content') + '</p>'
  }

  let html = fs.readFileSync(templatePath, 'utf-8')
  for (const [key, value] of Object.entries(variables)) {
    html = html.replaceAll('{{' + key + '}}', String(value))
  }
  return html
}

/**
 * Core send function — wraps Resend API.
 */
const sendEmail = async ({ to, subject, html, replyTo }) => {
  try {
    const result = await resendClient.emails.send({
      from    : APP_NAME + ' <' + FROM_EMAIL + '>',
      to      : Array.isArray(to) ? to : [to],
      subject,
      html,
      reply_to: replyTo ?? REPLY_TO,
    })

    console.log('Email sent to:', to, '| ID:', result?.data?.id)
    return result
  } catch (error) {
    console.error('Email send failed to', to, ':', error.message)
    throw error
  }
}

// ── Named email senders ───────────────────────────────────────────────────────

export const sendVerificationOtpEmail = async (to, otpCode, userName) => {
  const html = loadTemplate('verifyEmail.html', {
    USER_NAME : userName ?? 'User',
    OTP_CODE  : otpCode,
    APP_NAME,
    YEAR      : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Verify your email — ' + APP_NAME,
    html,
  })
}

export const sendPasswordResetEmail = async (to, resetLink, userName) => {
  const html = loadTemplate('resetPassword.html', {
    USER_NAME : userName ?? 'User',
    RESET_LINK: resetLink,
    APP_NAME,
    YEAR      : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Reset your password — ' + APP_NAME,
    html,
  })
}

export const sendStaffCredentialsEmail = async (to, credentialsData) => {
  const html = loadTemplate('staffCredentials.html', {
    COMPANY_NAME: credentialsData.companyName,
    CREDENTIALS : credentialsData.credentialsHtml,
    APP_NAME,
    YEAR        : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: credentialsData.companyName + ' — Staff Login Credentials',
    html,
  })
}

export const sendMemberWelcomeEmail = async (to, userName, qrCodeUrl, centerName) => {
  const html = loadTemplate('memberWelcome.html', {
    USER_NAME  : userName,
    CENTER_NAME: centerName,
    QR_CODE_URL: qrCodeUrl ?? '',
    APP_NAME,
    YEAR       : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Welcome to ' + centerName + '!',
    html,
  })
}

export const sendPaymentReceiptEmail = async (to, userName, payment) => {
  const html = loadTemplate('paymentReceipt.html', {
    USER_NAME  : userName ?? 'Member',
    PAYMENT_ID : payment._id,
    PAYMENT_DATE: new Date(payment.createdAt ?? Date.now()).toLocaleDateString(),
    AMOUNT     : payment.amount,
    SUBTOTAL   : payment.amount - (payment.vatAmount ?? 0),
    VAT        : payment.vatAmount ?? 0,
    METHOD     : (payment.method ?? 'cash').toUpperCase(),
    APP_NAME,
    YEAR       : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Payment Receipt — ' + APP_NAME,
    html,
  })
}

export const sendBookingConfirmationEmail = async (to, userName, booking) => {
  const html = loadTemplate('bookingConfirmation.html', {
    USER_NAME     : userName ?? 'Member',
    FACILITY_NAME : booking.facilityName ?? 'Facility',
    BOOKING_DATE  : booking.date,
    START_TIME    : booking.startTime,
    END_TIME      : booking.endTime,
    AMOUNT        : booking.amountPaid ?? 0,
    PAYMENT_METHOD: (booking.paymentMethod ?? 'cash').toUpperCase(),
    BOOKING_ID    : booking._id,
    APP_NAME,
    YEAR          : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Booking Confirmed — ' + APP_NAME,
    html,
  })
}

export const sendMembershipExpiryEmail = async (to, userName, membership) => {
  const html = loadTemplate('membershipExpiry.html', {
    USER_NAME  : userName,
    PLAN_NAME  : membership.planName,
    EXPIRY_DATE: membership.expiryDate,
    DAYS_LEFT  : membership.daysLeft ?? 3,
    RENEW_URL  : (process.env.CLIENT_URL ?? 'http://localhost:3000') + '/member/plans',
    APP_NAME,
    YEAR       : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Your membership expires soon — ' + APP_NAME,
    html,
  })
}

export const sendRefundConfirmationEmail = async (to, userName, refund) => {
  const html = loadTemplate('refundConfirmation.html', {
    USER_NAME      : userName,
    REFUND_AMOUNT  : refund.refundAmount,
    ORIGINAL_AMOUNT: refund.originalAmount ?? 0,
    REASON         : refund.requestReason ?? 'N/A',
    PROCESSED_DATE : new Date(refund.processedAt ?? Date.now()).toLocaleDateString(),
    REFUND_ID      : refund._id,
    APP_NAME,
    YEAR           : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Refund Processed — ' + APP_NAME,
    html,
  })
}
export const sendMemberApprovedEmail = async (to, data) => {
  const html = loadTemplate('memberApproved.html', {
    USER_NAME  : data.name,
    USERNAME   : data.username,
    TEMP_PASS  : data.tempPassword,
    CENTER_NAME: data.centerName,
    LOGIN_URL  : data.loginUrl,
    APP_NAME,
    YEAR       : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Account Approved — Welcome to ' + data.centerName,
    html,
  })
}

export const sendMemberTempPasswordEmail = async (to, data) => {
  const html = loadTemplate('memberApproved.html', {
    USER_NAME  : data.name,
    USERNAME   : data.username,
    TEMP_PASS  : data.tempPassword,
    CENTER_NAME: data.centerName,
    LOGIN_URL  : data.loginUrl,
    APP_NAME,
    YEAR       : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Your Login Credentials — ' + data.centerName,
    html,
  })
}

export const sendSubscriptionInvoiceEmail = async (to, data) => {
  const html = loadTemplate('paymentReceipt.html', {
    USER_NAME   : data.ownerName ?? 'Owner',
    PAYMENT_ID  : data.invoiceNumber,
    PAYMENT_DATE: new Date().toLocaleDateString(),
    AMOUNT      : data.amount,
    SUBTOTAL    : data.amount - (data.vatAmount ?? 0),
    VAT         : data.vatAmount ?? 0,
    METHOD      : 'Subscription',
    APP_NAME,
    YEAR        : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Subscription Invoice — ' + APP_NAME,
    html,
  })
}
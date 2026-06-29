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


// ──────────────────────────────────────────────────────────────────
// UPGRADE REQUEST EMAILS
// ──────────────────────────────────────────────────────────────────

const upgradeEmailShell = (title, color, bodyHtml) => `
  <!DOCTYPE html>
  <html>
    <body style="margin:0;padding:0;background:#f5f5fa;font-family:-apple-system,Segoe UI,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
              <tr>
                <td style="background:${color};padding:24px 32px;">
                  <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">${title}</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;color:#1a1a2e;line-height:1.6;font-size:14px;">
                  ${bodyHtml}
                  <p style="margin-top:32px;color:#999;font-size:12px;border-top:1px solid #f0f0f0;padding-top:16px;">
                    — ${APP_NAME} Team
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
`

export const sendUpgradeRequestEmail = async ({
  ownerEmail,
  ownerName,
  centerName,
  currentPlan,
  requestedPlan,
  amount,
}) => {
  const body = `
    <p>Hi <strong>${ownerName}</strong>,</p>
    <p>We've received your upgrade request for <strong>${centerName}</strong>.</p>
    <table style="border-collapse:collapse;margin:16px 0;width:100%;">
      <tr>
        <td style="padding:10px;background:#f8f8ff;color:#666;border-radius:6px 0 0 6px;">Current Plan</td>
        <td style="padding:10px;background:#f8f8ff;font-weight:bold;text-transform:capitalize;border-radius:0 6px 6px 0;">${currentPlan}</td>
      </tr>
      <tr><td colspan="2" style="height:4px;"></td></tr>
      <tr>
        <td style="padding:10px;background:#f8f8ff;color:#666;border-radius:6px 0 0 6px;">Requested Plan</td>
        <td style="padding:10px;background:#f8f8ff;font-weight:bold;text-transform:capitalize;border-radius:0 6px 6px 0;">${requestedPlan}</td>
      </tr>
      <tr><td colspan="2" style="height:4px;"></td></tr>
      <tr>
        <td style="padding:10px;background:#f8f8ff;color:#666;border-radius:6px 0 0 6px;">Amount</td>
        <td style="padding:10px;background:#f8f8ff;font-weight:bold;border-radius:0 6px 6px 0;">NPR ${amount.toLocaleString()}</td>
      </tr>
    </table>
    <p>Our team will verify your payment proof and activate your plan within <strong>24 hours</strong>.</p>
    <p>You'll receive another email once it's processed.</p>
  `
  return sendEmail({
    to: ownerEmail,
    subject: 'Upgrade Request Received — ' + centerName,
    html: upgradeEmailShell('Upgrade Request Received ✅', '#6c63ff', body),
  })
}

export const sendUpgradeApprovedEmail = async ({
  ownerEmail,
  ownerName,
  centerName,
  newPlan,
  amount,
}) => {
  const loginUrl = (process.env.CLIENT_URL ?? 'http://localhost:3000') + '/owner/billing'
  const body = `
    <p>Hi <strong>${ownerName}</strong>,</p>
    <p>Great news! Your upgrade request for <strong>${centerName}</strong> has been approved.</p>
    <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:16px;margin:16px 0;border-radius:6px;">
      <p style="margin:0;"><strong>New Plan:</strong> <span style="text-transform:capitalize;">${newPlan}</span></p>
      <p style="margin:6px 0 0 0;"><strong>Amount Paid:</strong> NPR ${amount.toLocaleString()}</p>
    </div>
    <p>Your new plan is now <strong>active</strong>. The invoice has been added to your billing page.</p>
    <p style="text-align:center;margin:24px 0;">
      <a href="${loginUrl}" style="background:#6c63ff;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:600;display:inline-block;">
        View Billing →
      </a>
    </p>
  `
  return sendEmail({
    to: ownerEmail,
    subject: 'Upgrade Approved — Welcome to ' + newPlan.toUpperCase() + '!',
    html: upgradeEmailShell('Upgrade Approved 🎉', '#22c55e', body),
  })
}

export const sendUpgradeRejectedEmail = async ({
  ownerEmail,
  ownerName,
  centerName,
  requestedPlan,
  reason,
}) => {
  const loginUrl = (process.env.CLIENT_URL ?? 'http://localhost:3000') + '/owner/billing'
  const body = `
    <p>Hi <strong>${ownerName}</strong>,</p>
    <p>Unfortunately, your upgrade request for <strong>${centerName}</strong> to the
       <strong style="text-transform:capitalize;">${requestedPlan}</strong> plan could not be approved.</p>
    <div style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px;margin:16px 0;border-radius:6px;">
      <p style="margin:0;color:#991b1b;"><strong>Reason:</strong></p>
      <p style="margin:6px 0 0 0;color:#7f1d1d;">${reason}</p>
    </div>
    <p>You can submit a new request after addressing the issue, or contact our support team for clarification.</p>
    <p style="text-align:center;margin:24px 0;">
      <a href="${loginUrl}" style="background:#6c63ff;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:600;display:inline-block;">
        Try Again →
      </a>
    </p>
  `
  return sendEmail({
    to: ownerEmail,
    subject: 'Upgrade Request Declined — ' + centerName,
    html: upgradeEmailShell('Upgrade Request Declined', '#ef4444', body),
  })
}
export const sendBookingConfirmedPaymentDueEmail = async (to, userName, booking) => {
  const html = loadTemplate('bookingConfirmedPaymentDue.html', {
    USER_NAME    : userName ?? 'Member',
    FACILITY_NAME: booking.facilityName ?? 'Facility',
    BOOKING_DATE : booking.date,
    START_TIME   : booking.startTime,
    END_TIME     : booking.endTime,
    AMOUNT_DUE   : Number(booking.amountDue ?? 0).toLocaleString('en-IN'),
    BOOKING_ID   : booking._id,
    APP_NAME,
    YEAR         : new Date().getFullYear(),
  })
  return sendEmail({
    to,
    subject: 'Booking Confirmed — Payment Due at Venue · ' + APP_NAME,
    html,
  })
}

export const sendNoShowEmail = async (to, memberName, booking) => {
  const facilityName = booking.facilityId?.name ?? 'your facility'
  const slotDate = new Date(`${booking.date}T${booking.startTime}:00`)
  const formattedDate = slotDate.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f5fa;font-family:-apple-system,Segoe UI,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
          <tr><td align="center">
            <table width="600" cellpadding="0" cellspacing="0"
              style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
              <tr><td style="background:#f97316;padding:24px 32px;">
                <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">
                  We missed you today
                </h1>
              </td></tr>
              <tr><td style="padding:32px;color:#1a1a2e;line-height:1.6;font-size:14px;">
                <p>Hi <strong>${memberName}</strong>,</p>
                <p>
                  We noticed you didn't check in for your booking at <strong>${facilityName}</strong>
                  on <strong>${formattedDate} at ${booking.startTime}</strong>.
                </p>

                <div style="background:#fff7ed;border-left:4px solid #f97316;
                            padding:16px;margin:20px 0;border-radius:6px;">
                  <p style="margin:0;color:#9a3412;font-size:13px;">
                    Your booking has been marked as a no-show. This may affect your booking privileges
                    if it happens repeatedly.
                  </p>
                </div>

                <p>
                  If something prevented you from coming, please let the center know.
                  We're here to help.
                </p>
                <p style="margin-top:32px;color:#999;font-size:12px;
                           border-top:1px solid #f0f0f0;padding-top:16px;">
                  — RecCenter Team
                </p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
    </html>
  `

  return sendEmail({
    to,
    subject: `You missed your booking at ${facilityName}`,
    html,
  })
}

const buildReminderEmail = ({ memberName, booking, headline, message, accentColor, ctaLabel, ctaUrl }) => {
  const facilityName = booking.facilityId?.name ?? 'your facility'
  const slotDate = new Date(`${booking.date}T${booking.startTime}:00`)
  const formattedDate = slotDate.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f5fa;font-family:-apple-system,Segoe UI,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
          <tr><td align="center">
            <table width="600" cellpadding="0" cellspacing="0"
              style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
              <tr><td style="background:${accentColor};padding:24px 32px;">
                <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">${headline}</h1>
              </td></tr>
              <tr><td style="padding:32px;color:#1a1a2e;line-height:1.6;font-size:14px;">
                <p>Hi <strong>${memberName}</strong>,</p>
                <p>${message}</p>

                <div style="background:#fafafa;border:1px solid #e8e8e8;
                            padding:16px;margin:20px 0;border-radius:8px;">
                  <table style="width:100%;border-collapse:collapse;">
                    <tr>
                      <td style="padding:6px 0;color:#666;width:90px;">Facility</td>
                      <td style="padding:6px 0;font-weight:600;">${facilityName}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;color:#666;">Date</td>
                      <td style="padding:6px 0;font-weight:600;">${formattedDate}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;color:#666;">Time</td>
                      <td style="padding:6px 0;font-weight:600;">${booking.startTime} – ${booking.endTime}</td>
                    </tr>
                  </table>
                </div>

                ${ctaUrl ? `
                  <div style="text-align:center;margin:24px 0;">
                    <a href="${ctaUrl}"
                       style="display:inline-block;padding:12px 28px;background:${accentColor};
                              color:#fff;text-decoration:none;border-radius:8px;
                              font-weight:700;font-size:14px;">
                      ${ctaLabel}
                    </a>
                  </div>
                ` : ''}

                <p style="margin-top:32px;color:#999;font-size:12px;
                           border-top:1px solid #f0f0f0;padding-top:16px;">
                  — RecCenter Team
                </p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
    </html>
  `
}

const baseUrl = () => process.env.CLIENT_URL ?? 'http://localhost:3000'

export const sendDayBeforeReminderEmail = (to, memberName, booking) =>
  sendEmail({
    to,
    subject: `Reminder: Your booking tomorrow at ${booking.facilityId?.name ?? 'the center'}`,
    html: buildReminderEmail({
      memberName,
      booking,
      headline   : 'Booking Tomorrow',
      message    : `This is a friendly reminder of your upcoming booking tomorrow. Get your team ready and show up on time!`,
      accentColor: '#2563eb',
      ctaLabel   : 'View Booking',
      ctaUrl     : `${baseUrl()}/member/bookings`,
    }),
  })

export const sendFourHourReminderEmail = (to, memberName, booking) =>
  sendEmail({
    to,
    subject: `Your booking is in 4 hours — ${booking.facilityId?.name ?? 'RecCenter'}`,
    html: buildReminderEmail({
      memberName,
      booking,
      headline   : 'Booking in 4 Hours',
      message    : `Your booking starts in about 4 hours. Make sure your team is ready, and reach out to the center if anything changes.`,
      accentColor: '#f59e0b',
      ctaLabel   : 'View Booking',
      ctaUrl     : `${baseUrl()}/member/bookings`,
    }),
  })

export const sendThirtyMinReminderEmail = (to, memberName, booking) =>
  sendEmail({
    to,
    subject: `Starting soon: Your booking at ${booking.facilityId?.name ?? 'RecCenter'}`,
    html: buildReminderEmail({
      memberName,
      booking,
      headline   : 'Your Game Starts Soon!',
      message    : `Your booking starts in about 30 minutes. Head to the center now and check in upon arrival.`,
      accentColor: '#16a34a',
      ctaLabel   : 'View Details',
      ctaUrl     : `${baseUrl()}/member/bookings`,
    }),
  })

  const baseUrlForEmail = () => process.env.CLIENT_URL ?? 'http://localhost:3000'

const buildWaitlistEmail = ({ memberName, facility, date, startTime, endTime, headline, message, accentColor, ctaLabel, ctaUrl }) => {
  const slotDate = new Date(`${date}T${startTime}:00`)
  const formattedDate = slotDate.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f5fa;font-family:-apple-system,Segoe UI,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
          <tr><td align="center">
            <table width="600" cellpadding="0" cellspacing="0"
              style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
              <tr><td style="background:${accentColor};padding:24px 32px;">
                <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">${headline}</h1>
              </td></tr>
              <tr><td style="padding:32px;color:#1a1a2e;line-height:1.6;font-size:14px;">
                <p>Hi <strong>${memberName}</strong>,</p>
                <p>${message}</p>

                <div style="background:#fafafa;border:1px solid #e8e8e8;
                            padding:16px;margin:20px 0;border-radius:8px;">
                  <table style="width:100%;border-collapse:collapse;">
                    <tr>
                      <td style="padding:6px 0;color:#666;width:90px;">Facility</td>
                      <td style="padding:6px 0;font-weight:600;">${facility?.name ?? 'the facility'}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;color:#666;">Date</td>
                      <td style="padding:6px 0;font-weight:600;">${formattedDate}</td>
                    </tr>
                    <tr>
                      <td style="padding:6px 0;color:#666;">Time</td>
                      <td style="padding:6px 0;font-weight:600;">${startTime} – ${endTime}</td>
                    </tr>
                  </table>
                </div>

                ${ctaUrl ? `
                  <div style="text-align:center;margin:24px 0;">
                    <a href="${ctaUrl}"
                       style="display:inline-block;padding:14px 32px;background:${accentColor};
                              color:#fff;text-decoration:none;border-radius:8px;
                              font-weight:700;font-size:14px;">
                      ${ctaLabel}
                    </a>
                  </div>
                ` : ''}

                <p style="margin-top:32px;color:#999;font-size:12px;
                           border-top:1px solid #f0f0f0;padding-top:16px;">
                  — RecCenter Team
                </p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
    </html>
  `
}

export const sendWaitlistJoinedEmail = (to, memberName, { date, startTime, endTime, facility }) =>
  sendEmail({
    to,
    subject: `You're on the waitlist for ${facility?.name ?? 'a slot'}`,
    html: buildWaitlistEmail({
      memberName, facility, date, startTime, endTime,
      headline   : 'On the Waitlist',
      message    : `Got it! You're on the waitlist for this slot. We'll notify you immediately by email and app notification if it opens up.`,
      accentColor: '#737373',
      ctaLabel   : 'View My Waitlist',
      ctaUrl     : `${baseUrlForEmail()}/member/bookings`,
    }),
  })

export const sendWaitlistOfferEmail = (to, memberName, { date, startTime, endTime, facility, offerExpiresAt, offerWindowMins }) =>
  sendEmail({
    to,
    subject: `🎉 Slot available! Confirm within ${offerWindowMins} minutes`,
    html: buildWaitlistEmail({
      memberName, facility, date, startTime, endTime,
      headline   : '🎉 Your Slot Just Opened!',
      message    : `Great news! The slot you were waiting for just became available. You have <strong>${offerWindowMins} minutes</strong> to confirm before we offer it to the next person.`,
      accentColor: '#16a34a',
      ctaLabel   : 'Confirm Booking Now',
      ctaUrl     : `${baseUrlForEmail()}/member/bookings`,
    }),
  })

export const sendWaitlistBroadcastEmail = (to, memberName, { date, startTime, endTime, facility, center }) => {
  const phone = center?.bookingPolicy?.contactForCancellation?.phone ?? center?.phone ?? ''
  return sendEmail({
    to,
    subject: `🔥 Last-minute slot open at ${facility?.name ?? 'the center'}`,
    html: buildWaitlistEmail({
      memberName, facility, date, startTime, endTime,
      headline   : '🔥 Last-Minute Slot Available',
      message    : `A slot just opened up at the last minute. ${phone ? `Call <strong>${phone}</strong> immediately to grab it!` : 'Visit the center now to grab it!'}`,
      accentColor: '#dc2626',
      ctaLabel   : phone ? 'Call Center Now' : 'View Details',
      ctaUrl     : phone ? `tel:${phone}` : `${baseUrlForEmail()}/member/bookings`,
    }),
  })
}

export { sendEmail }
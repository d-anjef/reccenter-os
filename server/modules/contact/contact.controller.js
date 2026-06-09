// server/modules/contact/contact.controller.js

import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse from '../../utils/ApiResponse.js'
import ApiError from '../../utils/ApiError.js'
import resendClient from '../../config/resend.js'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'hello@reccenteros.xyz'
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@anjef.com.np'

// ──────────────────────────────────────────────────────────────
// CONTACT FORM
// ──────────────────────────────────────────────────────────────
export const submitContactForm = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body

  if (!name || !email || !message) {
    throw new ApiError(400, 'Name, email, and message are required')
  }

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a2e; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;">
        📬 New Contact Form Submission
      </h2>
      <table style="width: 100%; margin-top: 20px;">
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600; width: 120px;">Name:</td>
          <td style="padding: 10px;">${name}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Email:</td>
          <td style="padding: 10px;">
            <a href="mailto:${email}">${email}</a>
          </td>
        </tr>
        ${
          phone
            ? `<tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Phone:</td>
          <td style="padding: 10px;">${phone}</td>
        </tr>`
            : ''
        }
        ${
          subject
            ? `<tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Subject:</td>
          <td style="padding: 10px;">${subject}</td>
        </tr>`
            : ''
        }
      </table>
      <div style="margin-top: 20px;">
        <div style="font-weight: 600; margin-bottom: 8px;">Message:</div>
        <div style="background: #fafafa; padding: 16px; border-radius: 8px; white-space: pre-wrap;">${message}</div>
      </div>
      <p style="margin-top: 30px; color: #999; font-size: 12px;">
        Sent from the RecCenterOS marketing site contact form.
      </p>
    </div>
  `

  await resendClient.emails.send({
    from: 'RecCenterOS <' + FROM_EMAIL + '>',
    to: [ADMIN_EMAIL],
    subject: 'Contact Form: ' + (subject || 'New message from ' + name),
    html,
    reply_to: email,
  })

  res.status(200).json(new ApiResponse(200, 'Message sent successfully', null))
})

// ──────────────────────────────────────────────────────────────
// DEMO REQUEST
// ──────────────────────────────────────────────────────────────
export const submitDemoRequest = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    centerName,
    facilities,
    centerSize,
    timeline,
    notes,
  } = req.body

  if (!name || !email || !phone || !centerName) {
    throw new ApiError(400, 'Name, email, phone, and center name are required')
  }

  const facilitiesText = Array.isArray(facilities)
    ? facilities.join(', ')
    : facilities || 'Not specified'

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a2e; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;">
        🎯 New Demo Request — HOT LEAD
      </h2>
      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; margin: 16px 0; border-radius: 6px;">
        <strong>Follow up within 24 hours for best results.</strong>
      </div>
      <table style="width: 100%; margin-top: 20px;">
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600; width: 140px;">Name:</td>
          <td style="padding: 10px;">${name}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Email:</td>
          <td style="padding: 10px;"><a href="mailto:${email}">${email}</a></td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Phone:</td>
          <td style="padding: 10px;"><a href="tel:${phone}">${phone}</a></td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Center Name:</td>
          <td style="padding: 10px;"><strong>${centerName}</strong></td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Facilities:</td>
          <td style="padding: 10px;">${facilitiesText}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Size:</td>
          <td style="padding: 10px;">${centerSize || 'Not specified'}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f8f8ff; font-weight: 600;">Timeline:</td>
          <td style="padding: 10px;">${timeline || 'Not specified'}</td>
        </tr>
      </table>
      ${
        notes
          ? `<div style="margin-top: 20px;">
        <div style="font-weight: 600; margin-bottom: 8px;">Additional Notes:</div>
        <div style="background: #fafafa; padding: 16px; border-radius: 8px; white-space: pre-wrap;">${notes}</div>
      </div>`
          : ''
      }
      <div style="margin-top: 30px; padding: 16px; background: #f0fdf4; border-radius: 8px; text-align: center;">
        <a href="mailto:${email}" style="display: inline-block; background: #22c55e; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: 600;">
          Reply to ${name} →
        </a>
      </div>
    </div>
  `

  // Send to admin
  await resendClient.emails.send({
    from: 'RecCenterOS Leads <' + FROM_EMAIL + '>',
    to: [ADMIN_EMAIL],
    subject: '🎯 Demo Request — ' + centerName,
    html,
    reply_to: email,
  })

  // Send confirmation to user
  const confirmHtml = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #6c63ff;">Thanks for your interest! 🎉</h2>
      <p>Hi ${name},</p>
      <p>We received your demo request for <strong>${centerName}</strong>.</p>
      <p>Our team will reach out within <strong>24 hours</strong> to schedule a personalized walkthrough of RecCenterOS.</p>
      <p>In the meantime, you can:</p>
      <ul>
        <li>Browse our <a href="https://reccenteros.xyz/features">features</a></li>
        <li>Check our <a href="https://reccenteros.xyz/pricing">pricing</a></li>
        <li>Start a free trial right away — no credit card needed</li>
      </ul>
      <p style="margin-top: 32px;">
        <a href="${
          process.env.CLIENT_URL || 'http://localhost:3000'
        }/auth/register" style="background: #6c63ff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">
          Start Free Trial Now
        </a>
      </p>
      <p style="margin-top: 32px; color: #999; font-size: 12px;">
        — The RecCenterOS Team<br/>
        Kathmandu, Nepal
      </p>
    </div>
  `

  await resendClient.emails.send({
    from: 'RecCenterOS <' + FROM_EMAIL + '>',
    to: [email],
    subject: 'Demo request received — RecCenterOS',
    html: confirmHtml,
  })

  res
    .status(200)
    .json(new ApiResponse(200, 'Demo request submitted successfully', null))
})
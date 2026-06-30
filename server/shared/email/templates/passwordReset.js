import { Heading, Paragraph, Callout, Button } from '../lib/emailComponents.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

export default ({ userName, resetLink, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const tenantName  = tenant?.name ?? 'RecCenterOS'

  const body = `
    ${Heading('Reset Your Password')}
    ${Paragraph(`Hi <strong>${userName ?? 'there'}</strong>,`)}
    ${Paragraph(`We received a request to reset your password for <strong>${tenantName}</strong>. Click the button below to choose a new one.`)}

    ${Button({
      label: 'Reset Password',
      href : resetLink,
      color: accentColor,
    })}

    ${Callout({
      text : `This link expires in <strong>1 hour</strong>. If you didn't request a password reset, you can safely ignore this email — your password won't change.`,
      color: 'warning',
      icon : '🔒',
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">If the button doesn't work, copy and paste this link into your browser:<br/><span style="word-break:break-all; color:#0a0a0a;">${resetLink}</span></span>`)}
  `

  return {
    subject: `Reset your password — ${tenantName}`,
    body,
  }
}
import { Heading, Paragraph, Callout, Button } from '../lib/emailComponents.js'
import { headerColorForTenant, emailTheme } from '../lib/emailTheme.js'

export default ({ userName, otpCode, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const tenantName  = tenant?.name ?? 'RecCenterOS'

  const otpDisplay = `
    <div style="margin: 24px auto; text-align: center;">
      <div style="display: inline-block; padding: 18px 32px;
                  background: ${emailTheme.colors.surface};
                  border: 2px dashed ${accentColor};
                  border-radius: 12px;
                  font-family: 'SF Mono', Monaco, monospace;
                  font-size: 32px; font-weight: 800;
                  letter-spacing: 8px;
                  color: ${emailTheme.colors.text};">
        ${otpCode}
      </div>
    </div>
  `

  const body = `
    ${Heading('Verify Your Email')}
    ${Paragraph(`Hi <strong>${userName ?? 'there'}</strong>,`)}
    ${Paragraph(`Welcome to <strong>${tenantName}</strong>! Use the verification code below to confirm your email address.`)}

    ${otpDisplay}

    ${Callout({
      text : `This code expires in <strong>10 minutes</strong>. If you didn't request this, you can safely ignore this email.`,
      color: 'info',
      icon : '🔒',
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">Having trouble? Reply to this email and we'll help you out.</span>`)}
  `

  return {
    subject: `Your verification code — ${tenantName}`,
    body,
  }
}
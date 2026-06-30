import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant, emailTheme } from '../lib/emailTheme.js'

export default ({ ownerName, companyName, credentialsHtml, tempPassword, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const loginUrl    = buildTenantUrl('/tenant-auth/login', tenant)

  const passwordDisplay = tempPassword
    ? `
      <div style="margin: 20px auto; text-align: center;">
        <div style="display: inline-block; padding: 14px 24px;
                    background: ${emailTheme.colors.surface};
                    border: 2px dashed ${accentColor};
                    border-radius: 10px;
                    font-family: 'SF Mono', Monaco, monospace;
                    font-size: 18px; font-weight: 700;
                    letter-spacing: 2px;
                    color: ${emailTheme.colors.text};">
          ${tempPassword}
        </div>
      </div>
    `
    : ''

  const body = `
    ${Heading('Staff Accounts Ready')}
    ${Paragraph(`Hi <strong>${ownerName ?? 'Owner'}</strong>,`)}
    ${Paragraph(`Your center <strong>${companyName}</strong> has been set up successfully. Below are the staff login credentials.`)}

    ${passwordDisplay ? `
      <p style="margin: 16px 0 4px; font-size: 13px; color: ${emailTheme.colors.textMuted}; text-align: center;">
        Temporary password for all staff accounts:
      </p>
      ${passwordDisplay}
    ` : ''}

    <div style="margin: 20px 0;">
      ${credentialsHtml ?? ''}
    </div>

    ${Callout({
      text : `<strong>Important:</strong> Each staff member must change this password on their first login. Your owner password is separate and remains the one you registered with.`,
      color: 'warning',
      icon : '🔐',
    })}

    ${Button({
      label: 'Sign In to Dashboard',
      href : loginUrl,
      color: accentColor,
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">Keep this email safe. If you lose access, contact our support team.</span>`)}
  `

  return {
    subject: `${companyName} — Staff Login Credentials`,
    body,
  }
}
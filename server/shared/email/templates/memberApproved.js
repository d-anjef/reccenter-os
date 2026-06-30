import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

export default ({ memberName, username, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const tenantName  = tenant?.name ?? 'the center'
  const loginUrl    = buildTenantUrl('/tenant-auth/login', tenant)

  const body = `
    ${Heading(`Welcome to ${tenantName}!`)}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your account at <strong>${tenantName}</strong> has been approved. You can now book facilities, view your bookings, and check in with your QR code.`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Username', value: `<code style="font-family:monospace;">${username ?? '—'}</code>` },
        { label: 'Center',   value: tenantName },
      ],
    })}

    ${Callout({
      text : `Sign in with the password you set during registration.`,
      color: 'info',
      icon : '🔑',
    })}

    ${Button({
      label: 'Sign In to Your Account',
      href : loginUrl,
      color: accentColor,
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">Welcome aboard! We're glad to have you.</span>`)}
  `

  return {
    subject: `Welcome to ${tenantName} — Account Approved`,
    body,
  }
}
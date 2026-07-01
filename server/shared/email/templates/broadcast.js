import { Heading, Paragraph, Callout, Button } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const formatMessage = (message) => {
  const escaped = escapeHtml(message)
  return escaped
    .replace(/\n\n+/g, '</p><p style="margin: 14px 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 15px; line-height: 1.7; color: #fafafa;">')
    .replace(/\n/g, '<br/>')
}

export default ({ memberName, subject, message, senderName, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const tenantName  = tenant?.name ?? 'the center'
  const dashboardUrl = buildTenantUrl('/member/dashboard', tenant)

  const body = `
    ${Heading(subject)}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}

    <div style="margin: 20px 0;
                padding: 20px 24px;
                background: #1f1f1f;
                border-left: 4px solid ${accentColor};
                border-radius: 10px;
                font-family: -apple-system, BlinkMacSystemFont, sans-serif;
                font-size: 15px; line-height: 1.7; color: #fafafa;">
      <p style="margin: 0 0 14px 0;">${formatMessage(message)}</p>
    </div>

    ${Paragraph(`<span style="color:#a3a3a3; font-size:13px;">— ${senderName ?? tenantName}</span>`)}

    ${Button({
      label: 'Open App',
      href : dashboardUrl,
      color: accentColor,
    })}

    ${Callout({
      text : `This is an announcement from ${tenantName}. To manage notifications, visit your profile settings.`,
      color: 'info',
      icon : 'ℹ️',
    })}
  `

  return {
    subject: `${subject} — ${tenantName}`,
    body,
  }
}
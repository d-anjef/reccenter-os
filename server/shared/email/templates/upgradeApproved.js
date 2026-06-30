import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildPlatformUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

export default ({ ownerName, centerName, newPlan, amount, invoiceUrl, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const billingUrl  = buildPlatformUrl('/owner/billing')

  const body = `
    ${Heading('🎉 Upgrade Approved!')}
    ${Paragraph(`Hi <strong>${ownerName ?? 'Owner'}</strong>,`)}
    ${Paragraph(`Great news! Your upgrade for <strong>${centerName}</strong> has been approved and is now active.`)}

    ${DetailBox({
      accentColor: '#22c55e',
      rows: [
        { label: 'New Plan',     value: `<span style="text-transform:capitalize; font-weight:700;">${newPlan}</span>` },
        { label: 'Amount Paid',  value: `NPR ${Number(amount).toLocaleString('en-IN')}` },
        { label: 'Status',       value: '<span style="color:#22c55e; font-weight:700;">✓ Active</span>' },
      ],
    })}

    ${invoiceUrl ? Callout({
      text : `Your invoice is ready. <a href="${invoiceUrl}" target="_blank" style="color:#60a5fa; font-weight:700;">Download PDF →</a>`,
      color: 'info',
      icon : '🧾',
    }) : ''}

    ${Button({
      label: 'View Billing',
      href : billingUrl,
      color: '#22c55e',
    })}

    ${Paragraph(`<span style="color:#a3a3a3; font-size:13px;">Thank you for upgrading. Enjoy the new features!</span>`)}
  `

  return {
    subject: `Upgrade Approved — Welcome to ${newPlan.charAt(0).toUpperCase() + newPlan.slice(1)}!`,
    body,
  }
}
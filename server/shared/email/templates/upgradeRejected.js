import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildPlatformUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

export default ({ ownerName, centerName, requestedPlan, reason, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const billingUrl  = buildPlatformUrl('/owner/billing')

  const body = `
    ${Heading('Upgrade Request Declined')}
    ${Paragraph(`Hi <strong>${ownerName ?? 'Owner'}</strong>,`)}
    ${Paragraph(`Unfortunately, your upgrade request for <strong>${centerName}</strong> to the <strong style="text-transform:capitalize;">${requestedPlan}</strong> plan could not be approved.`)}

    ${Callout({
      text : `<strong>Reason:</strong> ${reason}`,
      color: 'danger',
      icon : '⚠️',
    })}

    ${Paragraph(`You can submit a new request after addressing the issue above, or contact our support team for clarification.`)}

    ${Button({
      label: 'Try Again',
      href : billingUrl,
      color: accentColor,
    })}

    ${Paragraph(`<span style="color:#a3a3a3; font-size:13px;">Need help? Reply to this email and our team will assist you.</span>`)}
  `

  return {
    subject: `Upgrade Request Declined — ${centerName}`,
    body,
  }
}
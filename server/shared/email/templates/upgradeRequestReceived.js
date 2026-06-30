import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildPlatformUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

export default ({ ownerName, centerName, currentPlan, requestedPlan, amount, transactionId, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const billingUrl  = buildPlatformUrl('/owner/billing')

  const body = `
    ${Heading('Upgrade Request Received')}
    ${Paragraph(`Hi <strong>${ownerName ?? 'Owner'}</strong>,`)}
    ${Paragraph(`We've received your upgrade request for <strong>${centerName}</strong>. Our team will verify your payment and activate the new plan shortly.`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Current Plan',   value: `<span style="text-transform:capitalize;">${currentPlan}</span>` },
        { label: 'Requested Plan', value: `<span style="text-transform:capitalize;">${requestedPlan}</span>` },
        { label: 'Amount',         value: `NPR ${Number(amount).toLocaleString('en-IN')}` },
        ...(transactionId ? [{ label: 'Transaction ID', value: `<code style="font-family:monospace;">${transactionId}</code>` }] : []),
      ],
    })}

    ${Callout({
      text : `Our team will verify your payment proof and activate your plan within <strong>24 hours</strong>. You'll receive another email once it's processed.`,
      color: 'info',
      icon : '⏱️',
    })}

    ${Button({
      label: 'View Billing Status',
      href : billingUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `Upgrade Request Received — ${centerName}`,
    body,
  }
}
import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildPlatformUrl } from '../lib/buildTenantUrl.js'

export default ({ centerName, ownerName, ownerEmail, currentPlan, requestedPlan, amount, paymentMethod, transactionId, proofUrl }) => {
  const reviewUrl = buildPlatformUrl('/admin/subscriptions')

  const body = `
    ${Heading('New Upgrade Request')}
    ${Paragraph(`A new upgrade request requires your review.`)}

    ${DetailBox({
      accentColor: '#22c55e',
      rows: [
        { label: 'Center',         value: centerName },
        { label: 'Owner',          value: ownerName },
        { label: 'Owner Email',    value: `<a href="mailto:${ownerEmail}" style="color:#fafafa;">${ownerEmail}</a>` },
        { label: 'Current Plan',   value: `<span style="text-transform:capitalize;">${currentPlan}</span>` },
        { label: 'Requested Plan', value: `<span style="text-transform:capitalize;">${requestedPlan}</span>` },
        { label: 'Amount',         value: `NPR ${Number(amount).toLocaleString('en-IN')}` },
        { label: 'Payment Method', value: paymentMethod?.replace(/_/g, ' ').toUpperCase() },
        { label: 'Transaction',    value: `<code style="font-family:monospace;">${transactionId}</code>` },
      ],
    })}

    ${proofUrl ? `
      <div style="text-align:center; margin: 20px 0;">
        <a href="${proofUrl}" target="_blank"
           style="display:inline-block; padding:10px 20px;
                  background:#171717; color:#fafafa;
                  text-decoration:none; border-radius:8px;
                  font-family:-apple-system,sans-serif; font-size:13px; font-weight:600;
                  border: 1px solid #2a2a2a;">
          📎 View Payment Proof
        </a>
      </div>
    ` : ''}

    ${Callout({
      text : `Review the payment proof and either approve or reject this request.`,
      color: 'warning',
      icon : '⚡',
    })}

    ${Button({
      label: 'Review Upgrade Request',
      href : reviewUrl,
      color: '#22c55e',
    })}
  `

  return {
    subject: `[Action Required] Upgrade request from ${centerName}`,
    body,
  }
}
import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

export default ({ ownerName, centerName, invoiceNumber, plan, amount, periodStart, periodEnd, invoiceUrl, tenant }) => {
  const accentColor = headerColorForTenant(tenant)

  const body = `
    ${Heading('Your Invoice is Ready')}
    ${Paragraph(`Hi <strong>${ownerName ?? 'Owner'}</strong>,`)}
    ${Paragraph(`Here's your invoice for the recent subscription change at <strong>${centerName}</strong>.`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Invoice #',     value: `<code style="font-family:monospace;">${invoiceNumber}</code>` },
        { label: 'Plan',          value: `<span style="text-transform:capitalize; font-weight:700;">${plan}</span>` },
        { label: 'Period',        value: `${fmtDate(periodStart)} → ${fmtDate(periodEnd)}` },
        { label: 'Amount',        value: `<strong>NPR ${Number(amount).toLocaleString('en-IN')}</strong>` },
        { label: 'Status',        value: '<span style="color:#22c55e; font-weight:700;">✓ Paid</span>' },
      ],
    })}

    ${invoiceUrl ? Button({
      label: '📥 Download Invoice (PDF)',
      href : invoiceUrl,
      color: accentColor,
    }) : Paragraph(`<span style="color:#f87171; font-size:13px;">⚠️ Invoice PDF generation failed — please contact support.</span>`)}

    ${Paragraph(`<span style="color:#a3a3a3; font-size:13px;">Keep this email for your records. Reply if you have any billing questions.</span>`)}
  `

  return {
    subject: `Invoice ${invoiceNumber} — ${centerName}`,
    body,
  }
}
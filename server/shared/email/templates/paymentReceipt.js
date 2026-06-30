import { Heading, Paragraph, DetailBox, Button } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—'

export default ({ memberName, payment, booking, tenant }) => {
  const accentColor = headerColorForTenant(tenant)
  const tenantName  = tenant?.name ?? 'the center'
  const viewUrl     = buildTenantUrl('/member/payments', tenant)

  const subtotal = (payment?.amount ?? 0) - (payment?.vatAmount ?? 0)
  const vat      = payment?.vatAmount ?? 0
  const total    = payment?.amount ?? 0
  const method   = (payment?.method ?? 'cash').replace(/_/g, ' ').toUpperCase()

  const body = `
    ${Heading('Payment Receipt')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Thank you for your payment to <strong>${tenantName}</strong>. Here's your receipt for your records.`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Receipt ID', value: `<code style="font-family:monospace;">${String(payment?._id ?? '—').slice(-10).toUpperCase()}</code>` },
        { label: 'Date',       value: fmtDate(payment?.createdAt) },
        { label: 'Method',     value: method },
        ...(booking?.facilityId?.name ? [{ label: 'For', value: booking.facilityId.name }] : []),
        { label: 'Subtotal',   value: `Rs ${Number(subtotal).toLocaleString('en-IN')}` },
        ...(vat > 0 ? [{ label: 'VAT (13%)', value: `Rs ${Number(vat).toLocaleString('en-IN')}` }] : []),
        { label: 'Total Paid', value: `<strong style="font-size:15px;">Rs ${Number(total).toLocaleString('en-IN')}</strong>` },
      ],
    })}

    ${Button({
      label: 'View Payment History',
      href : viewUrl,
      color: accentColor,
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">Keep this email for your records. Reply if you have any questions about this payment.</span>`)}
  `

  return {
    subject: `Payment receipt — ${tenantName}`,
    body,
  }
}
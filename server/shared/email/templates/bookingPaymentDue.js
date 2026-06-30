import { Heading, Paragraph, DetailBox, Callout, Button } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    : '—'

const fmtTimeRange = (start, end) => start && end ? `${start} – ${end}` : (start ?? '—')

export default ({ memberName, booking, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? booking?.facilityName ?? 'your facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const amountDue    = booking?.amountDue ?? booking?.remainingAmount ?? booking?.totalAmount ?? 0
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const body = `
    ${Heading('Booking Confirmed — Payment Due at Venue')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your slot at <strong>${tenantName}</strong> is reserved! Please remember to pay when you arrive.`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Facility',   value: facilityName },
        { label: 'Date',       value: fmtDate(booking?.date) },
        { label: 'Time',       value: fmtTimeRange(booking?.startTime, booking?.endTime) },
        { label: 'Amount Due', value: `<strong style="color:#dc2626;">Rs ${Number(amountDue).toLocaleString('en-IN')}</strong>` },
      ],
    })}

    ${Callout({
      text : `Please pay <strong>Rs ${Number(amountDue).toLocaleString('en-IN')}</strong> in cash when you check in at the counter.`,
      color: 'warning',
      icon : '💵',
    })}

    ${Button({
      label: 'View My Booking',
      href : viewUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `Booking confirmed — payment due at ${tenantName}`,
    body,
  }
}
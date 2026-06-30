import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

const fmtTimeRange = (start, end) => {
  if (!start) return '—'
  if (!end)   return start
  return `${start} – ${end}`
}

export default ({ memberName, booking, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? booking?.facilityName ?? 'your facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const body = `
    ${Heading('Booking Confirmed')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your booking at <strong>${tenantName}</strong> is confirmed. We look forward to seeing you on the court!`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Facility',  value: facilityName },
        { label: 'Date',      value: fmtDate(booking?.date) },
        { label: 'Time',      value: fmtTimeRange(booking?.startTime, booking?.endTime) },
        { label: 'Amount',    value: booking?.totalAmount ? `Rs ${Number(booking.totalAmount).toLocaleString('en-IN')}` : null },
        { label: 'Booking ID', value: booking?._id ? `<code style="font-family:monospace; font-size:12px;">${String(booking._id).slice(-8).toUpperCase()}</code>` : null },
      ],
    })}

    ${Button({
      label: 'View My Booking',
      href : viewUrl,
      color: accentColor,
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">Need to make changes? Reply to this email or contact the center directly.</span>`)}
  `

  return {
    subject: `Booking Confirmed — ${tenantName}`,
    body,
  }
}
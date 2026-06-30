import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    : '—'

const fmtTimeRange = (start, end) => start && end ? `${start} – ${end}` : (start ?? '—')

export default ({ memberName, booking, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? 'your facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const body = `
    ${Heading('Booking in 4 Hours')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your booking at <strong>${tenantName}</strong> starts in about 4 hours. Make sure your team is ready and reach out if anything changes.`)}

    ${DetailBox({
      accentColor: '#f59e0b',
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(booking?.date) },
        { label: 'Time',     value: fmtTimeRange(booking?.startTime, booking?.endTime) },
      ],
    })}

    ${Callout({
      text : `Need to cancel? Do it now — you only have until 1 hour before your slot.`,
      color: 'warning',
      icon : '⏰',
    })}

    ${Button({
      label: 'View Booking',
      href : viewUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `Your booking is in 4 hours — ${tenantName}`,
    body,
  }
}
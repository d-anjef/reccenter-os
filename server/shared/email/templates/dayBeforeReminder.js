import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}

const fmtTimeRange = (start, end) => {
  if (!start) return '—'
  if (!end)   return start
  return `${start} – ${end}`
}

export default ({ memberName, booking, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? 'your facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const body = `
    ${Heading('Reminder: Booking Tomorrow')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`This is a friendly reminder that you have a booking at <strong>${tenantName}</strong> tomorrow. Get your team ready and show up on time!`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(booking?.date) },
        { label: 'Time',     value: fmtTimeRange(booking?.startTime, booking?.endTime) },
      ],
    })}

    ${Callout({
      text : `Can't make it? Please cancel at least 1 hour before your slot so others can play.`,
      color: 'info',
      icon : '💡',
    })}

    ${Button({
      label: 'View Booking',
      href : viewUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `Reminder: Booking tomorrow at ${tenantName}`,
    body,
  }
}
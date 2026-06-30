import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    : '—'

export default ({ memberName, facility, date, startTime, endTime, tenant }) => {
  const facilityName = facility?.name ?? 'the facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const body = `
    ${Heading("You're on the Waitlist")}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Got it! You're now on the waitlist for this slot at <strong>${tenantName}</strong>. We'll notify you immediately by email and app if it opens up.`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(date) },
        { label: 'Time',     value: `${startTime} – ${endTime}` },
      ],
    })}

    ${Callout({
      text : `Heads up: You can only be on one waitlist per day. Booking another slot the same day will remove this entry automatically.`,
      color: 'info',
      icon : '⏳',
    })}

    ${Button({
      label: 'View My Waitlist',
      href : viewUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `You're on the waitlist — ${facilityName}`,
    body,
  }
}
import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    : '—'

export default ({ memberName, facility, date, startTime, endTime, offerExpiresAt, offerWindowMins, tenant }) => {
  const facilityName = facility?.name ?? 'the facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const expiresAtFormatted = offerExpiresAt
    ? new Date(offerExpiresAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : null

  const body = `
    ${Heading('🎉 Your Slot Just Opened!')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Great news! The slot you were waiting for at <strong>${tenantName}</strong> just became available. Confirm quickly before we offer it to the next person.`)}

    ${DetailBox({
      accentColor: '#16a34a',
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(date) },
        { label: 'Time',     value: `${startTime} – ${endTime}` },
      ],
    })}

    ${Callout({
      text : `You have <strong>${offerWindowMins} minutes</strong> to confirm${expiresAtFormatted ? ` (until ${expiresAtFormatted})` : ''}. After that, the slot goes to the next person on the waitlist.`,
      color: 'warning',
      icon : '⏰',
    })}

    ${Button({
      label: 'Confirm Booking Now',
      href : viewUrl,
      color: '#16a34a',
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">If you no longer want this slot, you can ignore this email — it will expire automatically.</span>`)}
  `

  return {
    subject: ` Slot available — confirm within ${offerWindowMins} min`,
    body,
  }
}
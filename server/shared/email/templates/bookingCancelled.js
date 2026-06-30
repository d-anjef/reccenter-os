import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '—'

const fmtTimeRange = (start, end) => start && end ? `${start} – ${end}` : (start ?? '—')

export default ({ memberName, booking, reason, isEmergency, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? 'your facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const bookAgainUrl = buildTenantUrl('/member/book', tenant)

  const body = `
    ${Heading('Booking Cancelled')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your booking at <strong>${tenantName}</strong> has been cancelled successfully.`)}

    ${DetailBox({
      accentColor: '#ef4444',
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(booking?.date) },
        { label: 'Time',     value: fmtTimeRange(booking?.startTime, booking?.endTime) },
        ...(reason ? [{ label: 'Reason', value: reason }] : []),
        ...(isEmergency ? [{ label: 'Type', value: '<span style="color:#f87171;">Emergency cancellation</span>' }] : []),
      ],
    })}

    ${isEmergency ? Callout({
      text : `This was marked as an emergency cancellation. Repeated emergency cancellations may affect your reliability and booking privileges.`,
      color: 'warning',
      icon : '⚠️',
    }) : ''}

    ${Paragraph(`The slot has been released and is now available for other members.`)}

    ${Button({
      label: 'Book Another Slot',
      href : bookAgainUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `Booking Cancelled — ${tenantName}`,
    body,
  }
}
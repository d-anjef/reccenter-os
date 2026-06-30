import { Heading, Paragraph, DetailBox, Callout, Button } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    : '—'

export default ({ memberName, booking, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? 'your facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/book', tenant)

  const body = `
    ${Heading('Booking Cancelled')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your booking at <strong>${tenantName}</strong> has been automatically cancelled because payment was not received in time.`)}

    ${DetailBox({
      accentColor: '#dc2626',
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(booking?.date) },
        { label: 'Time',     value: booking?.startTime ?? '—' },
        { label: 'Reason',   value: `<span style="color:#dc2626;">Payment not confirmed within 24 hours</span>` },
      ],
    })}

    ${Callout({
      text : `If you still want this slot, please book again and complete your payment promptly.`,
      color: 'info',
      icon : 'ℹ️',
    })}

    ${Button({
      label: 'Book Again',
      href : viewUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `Booking auto-cancelled — ${tenantName}`,
    body,
  }
}
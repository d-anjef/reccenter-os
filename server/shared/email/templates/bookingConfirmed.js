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

const buildFacilityLine = (booking) => {
  const parts = []
  if (booking?.facilityId?.name) parts.push(booking.facilityId.name)
  else if (booking?.facilityName) parts.push(booking.facilityName)
  else parts.push('your facility')

  if (booking?.facilityId?.sport) parts.push(booking.facilityId.sport)
  if (booking?.sideLabel)         parts.push(booking.sideLabel)

  return parts.join(' · ')
}

export default ({ memberName, booking, tenant, qrImageUrl }) => {
  const facilityLine = buildFacilityLine(booking)
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const qrBlock = qrImageUrl ? `
    <table cellpadding="0" cellspacing="0" border="0" role="presentation"
           style="width: 100%; margin: 28px 0 8px 0;">
      <tr>
        <td align="center"
            style="padding: 24px 20px;
                   background: #ffffff;
                   border: 2px dashed #d4d4d4;
                   border-radius: 12px;">
          <div style="font-family: system-ui, sans-serif;
                      font-size: 11px; font-weight: 700;
                      color: #737373;
                      text-transform: uppercase;
                      letter-spacing: 0.08em;
                      margin-bottom: 14px;">
            🎫 Your Entry Ticket
          </div>
          <img src="${qrImageUrl}"
               alt="Entry QR"
               width="220" height="220"
               style="width: 220px; height: 220px;
                      display: block; margin: 0 auto;
                      border-radius: 8px;" />
          <div style="font-family: system-ui, sans-serif;
                      font-size: 13px; font-weight: 600;
                      color: #0a0a0a; margin-top: 14px;">
            Present this QR at the counter
          </div>
          <div style="font-family: system-ui, sans-serif;
                      font-size: 11px; color: #737373;
                      margin-top: 4px;">
            Valid for ${fmtDate(booking?.date)} only · single use
          </div>
        </td>
      </tr>
    </table>
  ` : ''

  const body = `
    ${Heading('Booking Confirmed')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your booking at <strong>${tenantName}</strong> is confirmed. We look forward to seeing you!`)}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Facility',   value: facilityLine },
        { label: 'Date',       value: fmtDate(booking?.date) },
        { label: 'Time',       value: fmtTimeRange(booking?.startTime, booking?.endTime) },
        { label: 'Amount',     value: booking?.totalAmount ? `Rs ${Number(booking.totalAmount).toLocaleString('en-IN')}` : null },
        { label: 'Booking ID', value: booking?._id ? `<code style="font-family:monospace; font-size:12px;">${String(booking._id).slice(-8).toUpperCase()}</code>` : null },
      ],
    })}

    ${qrBlock}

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
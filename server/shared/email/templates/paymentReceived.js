import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

const fmtDateTime = (d) => {
  if (!d) return '—'
  return new Date(d).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const fmtTimeRange = (start, end) => {
  if (!start) return '—'
  if (!end)   return start
  return `${start} – ${end}`
}

const fmtMethod = (method) => ({
  cash         : 'Cash',
  esewa        : 'eSewa',
  khalti       : 'Khalti',
  bank_transfer: 'Bank Transfer',
}[method] ?? method)

const buildFacilityLine = (booking) => {
  const parts = []
  if (booking?.facilityId?.name) parts.push(booking.facilityId.name)
  else if (booking?.facilityName) parts.push(booking.facilityName)
  else parts.push('your facility')

  if (booking?.facilityId?.sport) parts.push(booking.facilityId.sport)
  if (booking?.sideLabel)         parts.push(booking.sideLabel)

  return parts.join(' · ')
}

export default ({ memberName, booking, payment, tenant, qrImageDataUrl }) => {
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const bookNowUrl   = buildTenantUrl('/member/book', tenant)
  const facilityLine = buildFacilityLine(booking)

  

  const body = `
    ${Heading('Payment Received ✓')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Thanks for playing with us! Your payment has been received and your booking is fully confirmed.`)}

    ${DetailBox({
      accentColor: '#16a34a',
      rows: [
        { label: 'Amount',      value: payment?.amount ? `Rs ${Number(payment.amount).toLocaleString('en-IN')}` : null },
        { label: 'Method',      value: fmtMethod(payment?.method) },
        { label: 'Received on', value: fmtDateTime(payment?.confirmedAt ?? payment?.createdAt) },
      ],
    })}

    ${DetailBox({
      accentColor,
      rows: [
        { label: 'Facility',   value: facilityLine },
        { label: 'Date',       value: fmtDate(booking?.date) },
        { label: 'Time',       value: fmtTimeRange(booking?.startTime, booking?.endTime) },
        { label: 'Booking ID', value: booking?._id ? `<code style="font-family:monospace; font-size:12px;">${String(booking._id).slice(-8).toUpperCase()}</code>` : null },
      ],
    })}

    ${qrBlock}

    ${Callout({
      text : 'Thanks for choosing us — we hope you enjoy your session!',
      color: 'success',
      icon : '🎉',
    })}

    ${Button({
      label: 'Book Another Session',
      href : bookNowUrl,
      color: accentColor,
    })}

    ${Paragraph(`<span style="color:#6b7280; font-size:13px;">Questions? Reply to this email or contact the center directly.</span>`)}
  `

  return {
    subject: `Payment Received — ${tenantName}`,
    body,
  }
}
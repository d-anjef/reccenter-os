import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '—'

const fmtTimeRange = (start, end) => start && end ? `${start} – ${end}` : (start ?? '—')

export default ({ recipientName, memberName, memberPhone, memberEmail, booking, paymentMethod, status, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? 'a facility'
  const accentColor  = headerColorForTenant(tenant)
  const dashboardUrl = buildTenantUrl('/owner/dashboard', tenant)

  const statusLabel = {
    confirmed                 : '<span style="color:#22c55e; font-weight:700;">✓ Confirmed</span>',
    tentative                 : '<span style="color:#fbbf24; font-weight:700;">⏳ Tentative</span>',
    pending_cash              : '<span style="color:#fbbf24; font-weight:700;">💵 Pay at Counter</span>',
    pending                   : '<span style="color:#a3a3a3;">⌛ Pending</span>',
    pending_bank_verification : '<span style="color:#60a5fa;">🏦 Bank Verification</span>',
  }[status] ?? status

  const body = `
    ${Heading('New Booking Received')}
    ${Paragraph(`Hi <strong>${recipientName ?? 'there'}</strong>,`)}
    ${Paragraph(`A new booking has just been made at your center.`)}

    ${DetailBox({
      accentColor: '#22c55e',
      rows: [
        { label: 'Member',   value: memberName ?? '—' },
        ...(memberPhone ? [{ label: 'Phone', value: memberPhone }] : []),
        ...(memberEmail ? [{ label: 'Email', value: `<a href="mailto:${memberEmail}" style="color:#fafafa;">${memberEmail}</a>` }] : []),
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(booking?.date) },
        { label: 'Time',     value: fmtTimeRange(booking?.startTime, booking?.endTime) },
        ...(booking?.totalAmount ? [{ label: 'Amount', value: `Rs ${Number(booking.totalAmount).toLocaleString('en-IN')}` }] : []),
        ...(paymentMethod ? [{ label: 'Payment', value: paymentMethod.replace(/_/g, ' ').toUpperCase() }] : []),
        { label: 'Status',   value: statusLabel },
      ],
    })}

    ${status === 'pending_cash' ? Callout({
      text : `Payment will be collected when the member arrives. Confirm the booking from the Pending Payments page.`,
      color: 'warning',
      icon : '💵',
    }) : status === 'tentative' ? Callout({
      text : `This is a tentative hold. The member has limited time to confirm before it auto-releases.`,
      color: 'info',
      icon : '⏳',
    }) : ''}

    ${Button({
      label: 'View Booking',
      href : dashboardUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `New Booking: ${memberName ?? 'Member'} — ${facilityName} ${booking?.startTime ?? ''}`,
    body,
  }
}
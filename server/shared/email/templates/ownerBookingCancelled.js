import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '—'

const fmtTimeRange = (start, end) => start && end ? `${start} – ${end}` : (start ?? '—')

export default ({ recipientName, memberName, memberPhone, booking, reason, isEmergency, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? 'a facility'
  const accentColor  = headerColorForTenant(tenant)
  const dashboardUrl = buildTenantUrl('/owner/dashboard', tenant)

  const body = `
    ${Heading('Booking Cancelled by Member')}
    ${Paragraph(`Hi <strong>${recipientName ?? 'there'}</strong>,`)}
    ${Paragraph(`<strong>${memberName ?? 'A member'}</strong> just cancelled a booking. The slot is now available again.`)}

    ${DetailBox({
      accentColor: '#ef4444',
      rows: [
        { label: 'Member',   value: memberName ?? '—' },
        ...(memberPhone ? [{ label: 'Phone', value: memberPhone }] : []),
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(booking?.date) },
        { label: 'Time',     value: fmtTimeRange(booking?.startTime, booking?.endTime) },
        ...(reason ? [{ label: 'Reason', value: reason }] : []),
        ...(isEmergency ? [{ label: 'Type', value: '<span style="color:#f87171; font-weight:700;">⚠️ EMERGENCY</span>' }] : []),
      ],
    })}

    ${isEmergency ? Callout({
      text : `This was an emergency cancellation within the cutoff window. You may want to check on this member.`,
      color: 'warning',
      icon : '🚨',
    }) : Callout({
      text : `The slot has been released. If anyone was on the waitlist, they've been notified automatically.`,
      color: 'info',
      icon : 'ℹ️',
    })}

    ${Button({
      label: 'View Dashboard',
      href : dashboardUrl,
      color: accentColor,
    })}
  `

  return {
    subject: `${isEmergency ? '🚨 Emergency' : 'Cancelled'}: ${memberName ?? 'Member'} cancelled ${facilityName} booking`,
    body,
  }
}
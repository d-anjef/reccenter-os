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
  const phone        = tenant?.phone

  const body = `
    ${Heading('We Missed You Today')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`We noticed you didn't check in for your booking at <strong>${tenantName}</strong>. Your slot has been marked as a no-show.`)}

    ${DetailBox({
      accentColor: '#f97316',
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(booking?.date) },
        { label: 'Time',     value: booking?.startTime ?? '—' },
        { label: 'Status',   value: '<span style="color:#dc2626; font-weight:700;">No Show</span>' },
      ],
    })}

    ${Callout({
      text : `Frequent no-shows may affect your booking privileges. If something prevented you from coming, please let us know.`,
      color: 'warning',
      icon : '⚠️',
    })}

    ${phone ? Paragraph(`If you have any questions, call us at <strong>${phone}</strong> or reply to this email.`) : ''}

    ${Button({
      label: 'Book Again',
      href : buildTenantUrl('/member/book', tenant),
      color: accentColor,
    })}
  `

  return {
    subject: `You missed your booking — ${tenantName}`,
    body,
  }
}
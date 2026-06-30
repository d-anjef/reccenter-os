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
  const phone        = tenant?.phone
  const viewUrl      = buildTenantUrl('/member/book', tenant)

  const body = `
    ${Heading('🔥 Last-Minute Slot Available!')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`A slot at <strong>${tenantName}</strong> just opened up at the last minute. First come, first served!`)}

    ${DetailBox({
      accentColor: '#dc2626',
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Date',     value: fmtDate(date) },
        { label: 'Time',     value: `${startTime} – ${endTime}` },
      ],
    })}

    ${Callout({
      text : phone
        ? `Call <strong>${phone}</strong> NOW to grab this slot before someone else does.`
        : `Visit the center immediately to grab this slot.`,
      color: 'danger',
      icon : '⚡',
    })}

    ${Button({
      label: phone ? `Call ${phone}` : 'Open App',
      href : phone ? `tel:${phone}` : viewUrl,
      color: '#dc2626',
    })}
  `

  return {
    subject: ` Last-minute slot open at ${tenantName}`,
    body,
  }
}
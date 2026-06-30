import { Heading, Paragraph, DetailBox, Button, Callout } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { headerColorForTenant } from '../lib/emailTheme.js'

const fmtTimeRange = (start, end) => start && end ? `${start} – ${end}` : (start ?? '—')

export default ({ memberName, booking, tenant }) => {
  const facilityName = booking?.facilityId?.name ?? 'your facility'
  const accentColor  = headerColorForTenant(tenant)
  const tenantName   = tenant?.name ?? 'the center'
  const viewUrl      = buildTenantUrl('/member/bookings', tenant)

  const body = `
    ${Heading('Game Starts Soon!')}
    ${Paragraph(`Hi <strong>${memberName ?? 'Member'}</strong>,`)}
    ${Paragraph(`Your booking at <strong>${tenantName}</strong> starts in about 30 minutes. Head to the center now and don't forget to check in with your QR code.`)}

    ${DetailBox({
      accentColor: '#16a34a',
      rows: [
        { label: 'Facility', value: facilityName },
        { label: 'Time',     value: fmtTimeRange(booking?.startTime, booking?.endTime) },
      ],
    })}

    ${Callout({
      text : `Show your QR code at the counter to check in quickly.`,
      color: 'success',
      icon : '📱',
    })}

    ${Button({
      label: 'View My QR Code',
      href : buildTenantUrl('/member/profile', tenant),
      color: accentColor,
    })}
  `

  return {
    subject: `Starting soon — ${tenantName}`,
    body,
  }
}
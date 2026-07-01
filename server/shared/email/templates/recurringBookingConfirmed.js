import { Heading, Paragraph, DetailBox, Callout, Divider, Button } from '../lib/emailComponents.js'
import { buildTenantUrl } from '../lib/buildTenantUrl.js'
import { emailTheme } from '../lib/emailTheme.js'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const shortDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short',
  }) : '—'

const SectionTitle = (text) => `
  <div style="font-family: ${emailTheme.fonts.body};
              font-size: 12px; font-weight: 700;
              color: ${emailTheme.colors.textMuted};
              text-transform: uppercase;
              letter-spacing: 0.06em;
              margin: 24px 0 8px 0;">
    ${text}
  </div>
`

export default function recurringBookingConfirmedTemplate({
  memberName, parentBooking, sessions, tenant,
}) {
  const facilityName = parentBooking.facilityId?.name ?? 'Court'
  const sport        = parentBooking.facilityId?.sport
  const sideLabel    = parentBooking.sideLabel
  const rc           = parentBooking.recurringConfig ?? {}

  const totalAmount   = parentBooking.totalAmount || 0
  const advancePaid   = parentBooking.advancePaid || 0
  const balance       = totalAmount - advancePaid
  const totalSessions = sessions?.length ?? 0

  const facilityLine = [
    facilityName,
    sport && `· ${sport}`,
    sideLabel && `· ${sideLabel}`,
  ].filter(Boolean).join(' ')

  const bookingsUrl = buildTenantUrl(tenant, '/member/bookings')

  const detailRows = [
    { label: 'Court',    value: facilityLine },
    { label: 'Time',     value: `${parentBooking.startTime} – ${parentBooking.endTime}` },
    { label: 'Days',     value: (rc.daysOfWeek || []).join(', ') },
    { label: 'From',     value: fmtDate(rc.startDate) },
    { label: 'Until',    value: fmtDate(rc.endDate) },
    { label: 'Sessions', value: `${totalSessions} total` },
  ]

  const paymentRows = [
    { label: 'Total',    value: `Rs ${totalAmount.toLocaleString()}` },
    { label: 'Advance',  value: `Rs ${advancePaid.toLocaleString()}` },
    { label: 'Balance',  value: `Rs ${balance.toLocaleString()}` },
  ]

  const displayedSessions = (sessions ?? []).slice(0, 8)
  const remainingCount    = Math.max(0, totalSessions - displayedSessions.length)

  const sessionListHtml = displayedSessions.map((s, i, arr) => {
    const isLast     = i === arr.length - 1
    const border     = isLast ? '' : `border-bottom: 1px solid ${emailTheme.colors.border};`
    const paidLabel  = s.remainingAmount === 0
      ? `<span style="color:#4ade80;">✓ Paid</span>`
      : `Rs ${s.remainingAmount}`
    return `
      <tr>
        <td style="padding:10px 14px;${border}
                   font-family:${emailTheme.fonts.body};
                   font-size:13px;color:${emailTheme.colors.text};">
          ${shortDate(s.date)}
        </td>
        <td style="padding:10px 14px;${border}
                   font-family:${emailTheme.fonts.body};
                   font-size:13px;color:${emailTheme.colors.textMuted};
                   font-family:monospace;">
          ${s.startTime}
        </td>
        <td style="padding:10px 14px;${border}
                   font-family:${emailTheme.fonts.body};
                   font-size:13px;text-align:right;font-weight:600;
                   color:${emailTheme.colors.text};">
          ${paidLabel}
        </td>
      </tr>
    `
  }).join('')

  const sessionTable = `
    <table cellpadding="0" cellspacing="0" border="0" role="presentation"
           bgcolor="${emailTheme.colors.detailBg}"
           style="width:100%;background-color:${emailTheme.colors.detailBg};
                  border:1px solid ${emailTheme.colors.detailBorder};
                  border-radius:10px;margin:12px 0;
                  border-collapse:separate;overflow:hidden;">
      ${sessionListHtml}
    </table>
    ${remainingCount > 0
      ? `<p style="margin:6px 0 0;font-size:12px;color:${emailTheme.colors.textMuted};
                   text-align:center;font-family:${emailTheme.fonts.body};">
           + ${remainingCount} more sessions — view all on My Bookings
         </p>`
      : ''
    }
  `

  const body = [
    Heading('Recurring Booking Confirmed'),
    Paragraph(`Hi ${memberName},`),
    Paragraph('Your recurring court booking is confirmed. Here are the details:'),

    SectionTitle('Booking Details'),
    DetailBox({ rows: detailRows }),

    SectionTitle('Payment'),
    DetailBox({ rows: paymentRows, accentColor: '#4ade80' }),

    balance > 0
      ? Callout({
          text: 'Balance is collected per session at venue.',
          color: 'info',
          icon: '💵',
        })
      : '',

    Divider(),

    SectionTitle('Upcoming Sessions'),
    sessionTable,

    Callout({
      text: 'You will receive email and push reminders 24 hours, 4 hours, and 30 minutes before each session.',
      color: 'warning',
      icon: '🔔',
    }),

    Button({ label: 'View My Bookings', href: bookingsUrl }),

    Paragraph('You can cancel individual sessions or the entire series anytime from your bookings page.'),
  ].join('')

  return {
    subject: `Recurring booking confirmed · ${facilityName}`,
    body,
  }
}
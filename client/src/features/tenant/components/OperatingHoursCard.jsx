// client/src/features/tenant/components/OperatingHoursCard.jsx
// Displays center operating hours with today highlighted

import { useTenant } from '../../../context/TenantContext'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DAY_KEYS  = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

const formatTime = (time24) => {
  if (!time24) return ''
  const [h, m] = time24.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
)

const OperatingHoursCard = () => {
  const { tenant } = useTenant()
  const todayIndex = new Date().getDay()
  const hours      = tenant?.operatingHours ?? {}

  return (
    <div className="hours-card">
      <div className="hours-card-header">
        <ClockIcon />
        <h3 className="tp-h4">Operating Hours</h3>
      </div>

      <ul className="hours-list">
        {DAY_KEYS.map((key, index) => {
          const day      = hours[key]
          const isToday  = index === todayIndex
          const isClosed = !day || day.isClosed

          return (
            <li
              key={key}
              className={'hours-row' + (isToday ? ' is-today' : '')}
            >
              <span className="hours-day">
                {DAY_NAMES[index]}
                {isToday && <span className="hours-today-tag">Today</span>}
              </span>
              <span className="hours-time">
                {isClosed
                  ? <span className="hours-closed">Closed</span>
                  : `${formatTime(day.openTime)} – ${formatTime(day.closeTime)}`
                }
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default OperatingHoursCard
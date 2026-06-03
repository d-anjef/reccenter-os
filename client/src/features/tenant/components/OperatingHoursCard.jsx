
import { useTenant } from '../../../context/TenantContext'

const DAY_DEFINITIONS = [
  { key: 'SUN', index: 0, label: 'Sunday'    },
  { key: 'MON', index: 1, label: 'Monday'    },
  { key: 'TUE', index: 2, label: 'Tuesday'   },
  { key: 'WED', index: 3, label: 'Wednesday' },
  { key: 'THU', index: 4, label: 'Thursday'  },
  { key: 'FRI', index: 5, label: 'Friday'    },
  { key: 'SAT', index: 6, label: 'Saturday'  },
]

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
  const { tenant }  = useTenant()
  const todayIndex  = new Date().getDay()
  const opHours     = tenant?.operatingHours ?? {}

  // Resolve effective hours for a given day key (e.g. 'MON')
  // Priority: weeklySchedule[day] -> default
  const resolveDayHours = (dayKey) => {
    const weekly  = opHours.weeklySchedule?.[dayKey]
    const fallback = opHours.default ?? {}

    const open  = weekly?.open  ?? fallback.open  ?? null
    const close = weekly?.close ?? fallback.close ?? null

    if (!open || !close) {
      return { isClosed: true, open: null, close: null }
    }
    return { isClosed: false, open, close }
  }

  return (
    <div className="hours-card">
      <div className="hours-card-header">
        <ClockIcon />
        <h3 className="tp-h4">Operating Hours</h3>
      </div>

      <ul className="hours-list">
        {DAY_DEFINITIONS.map((day) => {
          const hours    = resolveDayHours(day.key)
          const isToday  = day.index === todayIndex

          return (
            <li
              key={day.key}
              className={'hours-row' + (isToday ? ' is-today' : '')}
            >
              <span className="hours-day">
                {day.label}
                {isToday && <span className="hours-today-tag">Today</span>}
              </span>
              <span className="hours-time">
                {hours.isClosed
                  ? <span className="hours-closed">Closed</span>
                  : `${formatTime(hours.open)} – ${formatTime(hours.close)}`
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
const PRESETS = [
  { label: '7 days',  days: 7   },
  { label: '30 days', days: 30  },
  { label: '90 days', days: 90  },
  { label: '6 months', days: 180 },
]

const ReportDateFilter = ({
  from, to, groupBy,
  onFromChange, onToChange, onGroupByChange,
}) => {

  const handlePreset = (days) => {
    const toDate   = new Date()
    const fromDate = new Date()
    fromDate.setDate(fromDate.getDate() - days)

    onFromChange(fromDate.toISOString().split('T')[0])
    onToChange(toDate.toISOString().split('T')[0])
  }

  return (
    <div className="report-filter">
      <div className="report-filter-dates">
        <div className="report-date-group">
          <span className="report-date-label">From</span>
          <input
            type="date"
            className="report-date-input"
            value={from}
            onChange={(e) => onFromChange(e.target.value)}
          />
        </div>

        <div className="report-date-group">
          <span className="report-date-label">To</span>
          <input
            type="date"
            className="report-date-input"
            value={to}
            onChange={(e) => onToChange(e.target.value)}
          />
        </div>

        {onGroupByChange && (
          <div className="report-date-group">
            <span className="report-date-label">Group</span>
            <select
              className="report-date-input"
              value={groupBy}
              onChange={(e) => onGroupByChange(e.target.value)}
              style={{ paddingRight: '4px' }}
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>
          </div>
        )}
      </div>

      <div className="report-presets">
        {PRESETS.map((p) => (
          <button
            key={p.days}
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => handlePreset(p.days)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default ReportDateFilter
import { useState } from 'react'
import '../reports.styles.css'

const PRESETS = [
  { label: '7D',  days: 7   },
  { label: '30D', days: 30  },
  { label: '90D', days: 90  },
  { label: '1Y',  days: 365 },
]

const ReportControls = ({
  from, to,
  onFromChange, onToChange,
  groupBy, onGroupByChange,
}) => {
  const [activePreset, setActivePreset] = useState(1)

  const applyPreset = (days, index) => {
    const end   = new Date()
    const start = new Date()
    start.setDate(start.getDate() - days)
    onFromChange(start.toISOString().split('T')[0])
    onToChange(end.toISOString().split('T')[0])
    setActivePreset(index)
  }

  return (
    <div className="report-controls">

      {/* Preset buttons */}
      <div className="report-presets">
        {PRESETS.map((p, i) => (
          <button
            key={p.label}
            className={`report-preset-btn${activePreset === i ? ' active' : ''}`}
            onClick={() => applyPreset(p.days, i)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="report-controls-sep" />

      {/* From */}
      <div className="report-date-group">
        <span className="report-date-label">From</span>
        <input
          type="date"
          className="report-date-input"
          value={from}
          onChange={(e) => { onFromChange(e.target.value); setActivePreset(-1) }}
        />
      </div>

      {/* To */}
      <div className="report-date-group">
        <span className="report-date-label">To</span>
        <input
          type="date"
          className="report-date-input"
          value={to}
          onChange={(e) => { onToChange(e.target.value); setActivePreset(-1) }}
        />
      </div>

      {/* Group by */}
      {onGroupByChange && (
        <>
          <div className="report-controls-sep" />
          <div className="report-date-group">
            <span className="report-date-label">Group</span>
            <select
              className="report-date-input"
              value={groupBy}
              onChange={(e) => onGroupByChange(e.target.value)}
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>
          </div>
        </>
      )}

    </div>
  )
}

export default ReportControls
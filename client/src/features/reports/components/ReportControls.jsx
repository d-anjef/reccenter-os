import { useState } from 'react'
import '../reports.styles.css'

const PRESETS = [
  { label: '7D',   days: 7  },
  { label: '30D',  days: 30 },
  { label: '90D',  days: 90 },
  { label: '1Y',   days: 365 },
]

const ReportControls = ({ from, to, onFromChange, onToChange, groupBy, onGroupByChange }) => {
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
      {/* Date presets */}
      <div className="report-presets">
        {PRESETS.map((preset, index) => (
          <button
            key={preset.label}
            className={'btn btn-sm ' + (activePreset === index ? 'btn-primary' : 'btn-ghost')}
            onClick={() => applyPreset(preset.days, index)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Custom date range */}
      <div className="report-date-group">
        <span className="report-date-label">From</span>
        <input
          type="date"
          className="report-date-input"
          value={from}
          onChange={(e) => { onFromChange(e.target.value); setActivePreset(-1) }}
        />
      </div>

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
        <div className="report-date-group">
          <span className="report-date-label">Group</span>
          <select
            value={groupBy}
            onChange={(e) => onGroupByChange(e.target.value)}
            style={{
              background: 'none',
              border    : 'none',
              color     : 'var(--color-text)',
              fontSize  : '13px',
              cursor    : 'pointer',
              padding   : 0,
            }}
          >
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
          </select>
        </div>
      )}
    </div>
  )
}

export default ReportControls
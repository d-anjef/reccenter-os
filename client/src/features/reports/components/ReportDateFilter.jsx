const ReportDateFilter = ({ from, to, groupBy, onFromChange, onToChange, onGroupByChange }) => {
  const groupOptions = [
    { value: 'day',   label: 'Daily'   },
    { value: 'week',  label: 'Weekly'  },
    { value: 'month', label: 'Monthly' },
  ]

  return (
    <div className="report-filters">
      <div>
        <div className="report-date-label">From</div>
        <input
          type="date"
          className="report-date-input"
          value={from}
          onChange={(e) => onFromChange(e.target.value)}
        />
      </div>

      <div>
        <div className="report-date-label">To</div>
        <input
          type="date"
          className="report-date-input"
          value={to}
          onChange={(e) => onToChange(e.target.value)}
        />
      </div>

      {onGroupByChange && (
        <div>
          <div className="report-date-label">Group By</div>
          <div className="flex flex-gap-2">
            {groupOptions.map((opt) => (
              <button
                key={opt.value}
                className={'btn btn-sm ' + (groupBy === opt.value ? 'btn-primary' : 'btn-ghost')}
                onClick={() => onGroupByChange(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ReportDateFilter
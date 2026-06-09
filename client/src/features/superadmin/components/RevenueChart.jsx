// client/src/features/superadmin/components/RevenueChart.jsx

// Pure CSS bar chart — no external dependencies

export default function RevenueChart({
  data = [],
  dataKey = 'revenue',
  color = '#0a0a0a',
  label = 'NPR',
}) {
  if (!data || data.length === 0) {
    return (
      <div className="rc-empty">
        <span>📊</span>
        <span>No data for this period</span>
      </div>
    )
  }

  const max = Math.max(...data.map((d) => d[dataKey]), 1)

  return (
    <div className="rc-wrap">
      {/* Y-axis labels */}
      <div className="rc-y-axis">
        {[100, 75, 50, 25, 0].map((pct) => (
          <div key={pct} className="rc-y-label">
            {pct === 0
              ? '0'
              : Math.round(max * (pct / 100)).toLocaleString()}
          </div>
        ))}
      </div>

      {/* Chart area */}
      <div className="rc-chart">
        {/* Grid lines */}
        <div className="rc-grid">
          {[0, 25, 50, 75, 100].map((pct) => (
            <div key={pct} className="rc-grid-line" />
          ))}
        </div>

        {/* Bars */}
        <div className="rc-bars">
          {data.map((d, i) => {
            const value = d[dataKey] || 0
            const height = max > 0 ? (value / max) * 100 : 0
            const date = new Date(d._id)
            const isToday =
              d._id === new Date().toISOString().split('T')[0]

            return (
              <div key={i} className="rc-bar-col" title={`${d._id}: ${value.toLocaleString()} ${label}`}>
                <div className="rc-bar-track">
                  <div
                    className="rc-bar-fill"
                    style={{
                      height: `${height}%`,
                      background: isToday ? color : color + 'cc',
                    }}
                  />
                </div>
                <div className="rc-bar-label">
                  {data.length <= 14
                    ? date.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })
                    : data.length <= 31
                    ? date.getDate()
                    : date.toLocaleDateString('en-US', { month: 'short' })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
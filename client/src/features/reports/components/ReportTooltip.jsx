// Shared tooltip for all Recharts charts — white theme

const fmtMoney = (v) => `Rs ${Number(v).toLocaleString('en-IN')}`
const fmtCount = (v) => Number(v).toLocaleString()

export const MoneyTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background  : '#ffffff',
      border      : '1px solid #e8e8e8',
      borderRadius: 10,
      padding     : '10px 14px',
      fontSize    : 12,
      boxShadow   : '0 4px 12px rgba(0,0,0,0.08)',
      fontFamily  : 'Inter, sans-serif',
    }}>
      <p style={{ color: '#a3a3a3', fontSize: 11, marginBottom: 4, fontWeight: 600 }}>
        {label}
      </p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: '#0a0a0a', fontWeight: 700, margin: 0 }}>
          <span style={{ color: '#737373', fontWeight: 500, marginRight: 6 }}>
            {entry.name}:
          </span>
          {fmtMoney(entry.value)}
        </p>
      ))}
    </div>
  )
}

export const CountTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background  : '#ffffff',
      border      : '1px solid #e8e8e8',
      borderRadius: 10,
      padding     : '10px 14px',
      fontSize    : 12,
      boxShadow   : '0 4px 12px rgba(0,0,0,0.08)',
      fontFamily  : 'Inter, sans-serif',
    }}>
      <p style={{ color: '#a3a3a3', fontSize: 11, marginBottom: 4, fontWeight: 600 }}>
        {label}
      </p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: '#0a0a0a', fontWeight: 700, margin: 0 }}>
          <span style={{ color: '#737373', fontWeight: 500, marginRight: 6 }}>
            {entry.name}:
          </span>
          {fmtCount(entry.value)}
        </p>
      ))}
    </div>
  )
}

export default MoneyTooltip
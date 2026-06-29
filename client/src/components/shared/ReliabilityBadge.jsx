const TIER_CONFIG = {
  new       : { label: 'New',        color: '#2563eb', bg: '#dbeafe', emoji: '🆕' },
  trusted   : { label: 'Trusted',    color: '#16a34a', bg: '#dcfce7', emoji: '🟢' },
  average   : { label: 'Average',    color: '#d97706', bg: '#fed7aa', emoji: '🟡' },
  high_risk : { label: 'High Risk',  color: '#dc2626', bg: '#fee2e2', emoji: '🔴' },
}

const ReliabilityBadge = ({ tier, size = 'sm', showLabel = true, stats = null }) => {
  const config = TIER_CONFIG[tier] ?? TIER_CONFIG.new

  const sizeMap = {
    xs: { padding: '2px 6px',  fontSize: 10, gap: 3 },
    sm: { padding: '3px 8px',  fontSize: 11, gap: 4 },
    md: { padding: '4px 10px', fontSize: 12, gap: 5 },
  }

  const sz = sizeMap[size] ?? sizeMap.sm

  const tooltip = stats
    ? `Reliability: ${config.label} · ${stats.completedCount ?? 0} completed · ${stats.noShowCount ?? 0} no-shows`
    : `Reliability tier: ${config.label}`

  return (
    <span
      style={{
        display       : 'inline-flex',
        alignItems    : 'center',
        gap           : sz.gap,
        padding       : sz.padding,
        background    : config.bg,
        color         : config.color,
        borderRadius  : 100,
        fontSize      : sz.fontSize,
        fontWeight    : 700,
        whiteSpace    : 'nowrap',
        letterSpacing : 0.2,
      }}
      title={tooltip}
    >
      <span style={{ fontSize: sz.fontSize + 1, lineHeight: 1 }}>{config.emoji}</span>
      {showLabel && config.label}
      {stats && stats.noShowCount > 0 && (
        <span style={{ opacity: 0.7, fontSize: sz.fontSize - 1 }}>
          · {stats.noShowCount} ✗
        </span>
      )}
    </span>
  )
}

export default ReliabilityBadge
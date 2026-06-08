// client/src/features/superadmin/components/PlatformStats.jsx

export default function PlatformStats({ overview }) {
  const stats = [
    {
      label: "Total Centers",
      value: overview.totalCenters,
      icon: "🏢",
      sub: `${overview.byStatus?.active || 0} active`,
    },
    {
      label: "Total Members",
      value: overview.totalUsers?.toLocaleString(),
      icon: "👥",
      sub: "across all centers",
    },
    {
      label: "Total Bookings",
      value: overview.totalBookings?.toLocaleString(),
      icon: "📅",
      sub: "all time",
    },
    {
      label: "Platform GMV",
      value: `NPR ${overview.gmv?.toLocaleString()}`,
      icon: "💰",
      sub: "total processed",
    },
    {
      label: "MRR",
      value: `NPR ${overview.mrr?.toLocaleString()}`,
      icon: "📈",
      sub: `ARR: NPR ${overview.arr?.toLocaleString()}`,
    },
    {
      label: "Suspended",
      value: overview.byStatus?.suspended || 0,
      icon: "⛔",
      sub: `${overview.byStatus?.overdue || 0} overdue`,
      alert: (overview.byStatus?.suspended || 0) > 0,
    },
  ];

  return (
    <div className="sa-stats-grid">
      {stats.map((s) => (
        <div key={s.label} className={`sa-stat-card ${s.alert ? "alert" : ""}`}>
          <div className="sa-stat-icon">{s.icon}</div>
          <div className="sa-stat-value">{s.value}</div>
          <div className="sa-stat-label">{s.label}</div>
          <div className="sa-stat-sub">{s.sub}</div>
        </div>
      ))}
    </div>
  );
}
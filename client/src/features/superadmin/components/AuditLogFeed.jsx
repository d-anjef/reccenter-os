// client/src/features/superadmin/components/AuditLogFeed.jsx

const ACTION_ICONS = {
  CENTER_SUSPENDED: "⛔",
  CENTER_REACTIVATED: "✅",
  SUBSCRIPTION_UPGRADED: "⬆️",
  SUBSCRIPTION_CANCELLED: "❌",
  OWNER_IMPERSONATED: "🔐",
  DOMAIN_VERIFIED: "🌍",
  DOMAIN_REMOVED: "🗑️",
  BANK_TRANSFER_APPROVED: "💚",
  BANK_TRANSFER_REJECTED: "💔",
  PAYMENT_CONFIG_CHANGED: "⚙️",
};

export default function AuditLogFeed({ logs }) {
  if (!logs?.length) {
    return <div className="sa-empty">No activity yet.</div>;
  }

  return (
    <div className="sa-audit-feed">
      {logs.map((log) => (
        <div key={log._id} className="sa-audit-item">
          <span className="sa-audit-icon">
            {ACTION_ICONS[log.action] || "📋"}
          </span>
          <div className="sa-audit-content">
            <span className="sa-audit-action">{log.action.replace(/_/g, " ")}</span>
            <span className="sa-audit-meta">
              by {log.actor?.userId?.name || log.actor?.role || "system"}
              {log.centerId?.name ? ` · ${log.centerId.name}` : ""}
            </span>
          </div>
          <span className="sa-audit-time">
            {new Date(log.createdAt).toLocaleTimeString("en-NP", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      ))}
    </div>
  );
}
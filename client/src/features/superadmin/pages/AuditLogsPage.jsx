// client/src/features/superadmin/pages/AuditLogsPage.jsx

import { useEffect, useState, useCallback } from "react";
import { superadminApi } from "../services/superadmin.api";
import AuditLogFeed from "../components/AuditLogFeed";

const ACTIONS = [
  "CENTER_SUSPENDED", "CENTER_REACTIVATED",
  "SUBSCRIPTION_UPGRADED", "OWNER_IMPERSONATED",
  "DOMAIN_VERIFIED", "BANK_TRANSFER_APPROVED",
  "BANK_TRANSFER_REJECTED", "PAYMENT_CONFIG_CHANGED",
];

export default function AuditLogsPage() {
  const [data, setData] = useState({ logs: [], total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ page: 1, action: "" });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await superadminApi.getAuditLogs(filters);
      setData(result);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <h1>Audit Logs ({data.total})</h1>
      </div>
      <div className="sa-filters">
        <select
          value={filters.action}
          onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value, page: 1 }))}
          className="sa-select"
        >
          <option value="">All Actions</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>{a.replace(/_/g, " ")}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <div className="sa-loading">Loading logs...</div>
      ) : (
        <>
          <div className="sa-card">
            <AuditLogFeed logs={data.logs} />
          </div>
          <div className="sa-pagination">
            <button
              className="sa-btn-sm"
              disabled={filters.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
            >
              Previous
            </button>
            <span>Page {filters.page} of {data.totalPages}</span>
            <button
              className="sa-btn-sm"
              disabled={filters.page >= data.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}


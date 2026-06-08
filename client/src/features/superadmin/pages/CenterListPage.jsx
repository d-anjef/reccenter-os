// client/src/features/superadmin/pages/CentersListPage.jsx

import { useEffect, useState, useCallback } from "react";
import { superadminApi } from "../services/superadmin.api";
import CentersTable from "../components/CentersTable";
import "../superadmin.styles.css";

export default function CentersListPage() {
  const [data, setData] = useState({ centers: [], total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ page: 1, status: "", plan: "", search: "" });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await superadminApi.getCenters(filters);
      setData(result);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <h1>All Centers ({data.total})</h1>
      </div>

      <div className="sa-filters">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
          className="sa-input"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}
          className="sa-select"
        >
          <option value="">All Statuses</option>
          <option value="trialing">Trialing</option>
          <option value="active">Active</option>
          <option value="overdue">Overdue</option>
          <option value="suspended">Suspended</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={filters.plan}
          onChange={(e) => setFilters((f) => ({ ...f, plan: e.target.value, page: 1 }))}
          className="sa-select"
        >
          <option value="">All Plans</option>
          <option value="trial">Trial</option>
          <option value="starter">Starter</option>
          <option value="pro">Pro</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </div>

      {loading ? (
        <div className="sa-loading">Loading centers...</div>
      ) : (
        <>
          <CentersTable
            centers={data.centers}
            onRefresh={load}
          />
          <div className="sa-pagination">
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              className="sa-btn-sm"
            >
              Previous
            </button>
            <span>Page {filters.page} of {data.totalPages}</span>
            <button
              disabled={filters.page >= data.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              className="sa-btn-sm"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
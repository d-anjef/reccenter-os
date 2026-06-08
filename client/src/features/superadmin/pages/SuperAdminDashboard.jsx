// client/src/features/superadmin/pages/SuperAdminDashboard.jsx

import { useEffect, useState } from "react";
import { superadminApi } from "../services/superadmin.api";
import CentersTable from "../components/CentersTable";
import PlatformStats from "../components/PlatformStats";
import AuditLogFeed from "../components/AuditLogFeed";
import "../superadmin.styles.css";
import DashboardShell from '../../../components/layout/DashboardShell'

export default function SuperAdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    superadminApi.getOverview().then((data) => {
      setOverview(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="sa-loading">Loading platform data...</div>;

  return (
    <DashboardShell>
      <div className="sa-dashboard">
        <div className="sa-header">
          <h1>Platform Overview</h1>
          <span className="sa-badge">SuperAdmin</span>
        </div>

      <PlatformStats overview={overview} />

      <div className="sa-grid-2">
        <div className="sa-card">
          <h3>Recent Centers</h3>
          <CentersTable
            centers={overview.recentCenters}
            compact
          />
        </div>
        <div className="sa-card">
          <h3>Recent Activity</h3>
          <AuditLogFeed logs={overview.recentAuditLogs} />
        </div>
      </div>
    </div>
    </DashboardShell>
  );
}
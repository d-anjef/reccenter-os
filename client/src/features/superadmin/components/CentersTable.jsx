// client/src/features/superadmin/components/CentersTable.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { superadminApi } from "../services/superadmin.api";
import { toast } from "react-hot-toast";

const STATUS_COLORS = {
  trialing: "#f59e0b",
  active: "#22c55e",
  overdue: "#f97316",
  suspended: "#ef4444",
  cancelled: "#94a3b8",
};

const PLAN_COLORS = {
  trial: "#94a3b8",
  starter: "#6c63ff",
  pro: "#8b5cf6",
  enterprise: "#ec4899",
};

export default function CentersTable({ centers, compact = false, onRefresh }) {
  const navigate = useNavigate();
  const [actionLoading, setActionLoading] = useState(null);

  async function handleSuspend(centerId) {
    if (!window.confirm("Suspend this center? Members will lose access.")) return;
    setActionLoading(centerId + "_suspend");
    try {
      await superadminApi.suspendCenter(centerId);
      toast.success("Center suspended.");
      onRefresh?.();
    } catch {
      toast.error("Failed to suspend center.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReactivate(centerId) {
    setActionLoading(centerId + "_reactivate");
    try {
      await superadminApi.reactivateCenter(centerId);
      toast.success("Center reactivated.");
      onRefresh?.();
    } catch {
      toast.error("Failed to reactivate center.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleImpersonate(centerId) {
    try {
      const { token, owner } = await superadminApi.impersonateOwner(centerId);
      // Open in new tab with impersonation token
      window.open(
        `/impersonate?token=${token}&name=${encodeURIComponent(owner.name)}`,
        "_blank"
      );
    } catch {
      toast.error("Failed to impersonate owner.");
    }
  }

  return (
    <div className="sa-table-wrapper">
      <table className="sa-table">
        <thead>
          <tr>
            <th>Center</th>
            <th>Owner</th>
            <th>Plan</th>
            <th>Status</th>
            {!compact && <th>Created</th>}
            {!compact && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {centers.map((c) => (
            <tr
              key={c._id}
              className="sa-table-row"
              onClick={() => !compact && navigate(`/superadmin/centers/${c._id}`)}
            >
              <td>
                <span className="sa-center-name">{c.name}</span>
              </td>
              <td>
                <span>{c.ownerId?.name}</span>
                <span className="sa-muted">{c.ownerId?.email}</span>
              </td>
              <td>
                <span
                  className="sa-pill"
                  style={{
                    background: PLAN_COLORS[c.subscription?.plan] + "22",
                    color: PLAN_COLORS[c.subscription?.plan],
                  }}
                >
                  {c.subscription?.plan || "—"}
                </span>
              </td>
              <td>
                <span
                  className="sa-pill"
                  style={{
                    background: STATUS_COLORS[c.subscription?.status] + "22",
                    color: STATUS_COLORS[c.subscription?.status],
                  }}
                >
                  {c.subscription?.status || "—"}
                </span>
              </td>
              {!compact && (
                <td>{new Date(c.createdAt).toLocaleDateString("en-NP")}</td>
              )}
              {!compact && (
                <td onClick={(e) => e.stopPropagation()}>
                  <div className="sa-actions">
                    {c.subscription?.status === "suspended" ? (
                      <button
                        className="sa-btn-sm success"
                        onClick={() => handleReactivate(c._id)}
                        disabled={actionLoading === c._id + "_reactivate"}
                      >
                        Reactivate
                      </button>
                    ) : (
                      <button
                        className="sa-btn-sm danger"
                        onClick={() => handleSuspend(c._id)}
                        disabled={actionLoading === c._id + "_suspend"}
                      >
                        Suspend
                      </button>
                    )}
                    <button
                      className="sa-btn-sm"
                      onClick={() => handleImpersonate(c._id)}
                    >
                      Impersonate
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
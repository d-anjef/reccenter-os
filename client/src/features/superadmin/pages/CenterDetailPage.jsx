// client/src/features/superadmin/pages/CenterDetailPage.jsx

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { superadminApi } from "../services/superadmin.api";
import AuditLogFeed from "../components/AuditLogFeed";
import PlanChangeModal from "../components/PlanChangeModal";
import { toast } from "react-hot-toast";
import "../superadmin.styles.css";

export default function CenterDetailPage() {
  const { centerId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPlanModal, setShowPlanModal] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const result = await superadminApi.getCenterDetail(centerId);
      setData(result);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [centerId]);

  if (loading) return <div className="sa-loading">Loading center data...</div>;
  if (!data) return <div className="sa-empty">Center not found.</div>;

  const { center, subscription, bookingStats, revenue, totalTransactions, auditLogs } = data;

  return (
    <div className="sa-page">
      <div className="sa-page-header">
        <div>
          <h1>{center.name}</h1>
          <span className="sa-muted">{center.contact?.email}</span>
        </div>
        <div className="sa-header-actions">
          <button className="sa-btn" onClick={() => setShowPlanModal(true)}>
            Change Plan
          </button>
          <button
            className="sa-btn-sm"
            onClick={async () => {
              const { token, owner } = await superadminApi.impersonateOwner(centerId);
              window.open(
                `/impersonate?token=${token}&name=${encodeURIComponent(owner.name)}`,
                "_blank"
              );
            }}
          >
            🔐 Impersonate
          </button>
        </div>
      </div>

      {/* Subscription status banner */}
      {subscription?.status === "suspended" && (
        <div className="sa-alert danger">
          ⛔ This center is currently suspended.
          <button
            className="sa-btn-sm success"
            onClick={async () => {
              await superadminApi.reactivateCenter(centerId);
              toast.success("Reactivated.");
              load();
            }}
          >
            Reactivate
          </button>
        </div>
      )}
      {subscription?.status === "overdue" && (
        <div className="sa-alert warning">
          ⚠️ Payment overdue. {subscription.graceDaysRemaining} days until suspension.
        </div>
      )}

      {/* Stats row */}
      <div className="sa-stats-grid compact">
        <div className="sa-stat-card">
          <div className="sa-stat-value">NPR {revenue?.toLocaleString()}</div>
          <div className="sa-stat-label">Total Revenue</div>
        </div>
        <div className="sa-stat-card">
          <div className="sa-stat-value">{totalTransactions}</div>
          <div className="sa-stat-label">Transactions</div>
        </div>
        <div className="sa-stat-card">
          <div className="sa-stat-value">
            {Object.values(bookingStats || {}).reduce((a, b) => a + b, 0)}
          </div>
          <div className="sa-stat-label">Total Bookings</div>
        </div>
        <div className="sa-stat-card">
          <div className="sa-stat-value" style={{ textTransform: "capitalize" }}>
            {subscription?.plan}
          </div>
          <div className="sa-stat-label">Current Plan</div>
        </div>
      </div>

      {/* Owner info */}
      <div className="sa-card">
        <h3>Owner Details</h3>
        <div className="sa-detail-grid">
          <div><span className="sa-label">Name</span><span>{center.ownerId?.name}</span></div>
          <div><span className="sa-label">Email</span><span>{center.ownerId?.email}</span></div>
          <div><span className="sa-label">Phone</span><span>{center.ownerId?.phone || "—"}</span></div>
          <div>
            <span className="sa-label">Member Since</span>
            <span>{new Date(center.ownerId?.createdAt).toLocaleDateString("en-NP")}</span>
          </div>
        </div>
      </div>

      {/* Subscription info */}
      <div className="sa-card">
        <h3>Subscription</h3>
        <div className="sa-detail-grid">
          <div><span className="sa-label">Plan</span><span style={{ textTransform: "capitalize" }}>{subscription?.plan}</span></div>
          <div><span className="sa-label">Status</span><span style={{ textTransform: "capitalize" }}>{subscription?.status}</span></div>
          <div>
            <span className="sa-label">Period</span>
            <span>
              {subscription?.currentPeriodStart
                ? `${new Date(subscription.currentPeriodStart).toLocaleDateString("en-NP")} → ${new Date(subscription.currentPeriodEnd).toLocaleDateString("en-NP")}`
                : "Trial"}
            </span>
          </div>
          <div>
            <span className="sa-label">Max Facilities</span>
            <span>{subscription?.limits?.maxFacilities}</span>
          </div>
          <div>
            <span className="sa-label">Max Staff</span>
            <span>{subscription?.limits?.maxStaff}</span>
          </div>
          <div>
            <span className="sa-label">Analytics</span>
            <span>{subscription?.limits?.analyticsAccess ? "✅" : "❌"}</span>
          </div>
        </div>
      </div>

      {/* Invoice history */}
      {subscription?.invoices?.length > 0 && (
        <div className="sa-card">
          <h3>Invoice History</h3>
          <table className="sa-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Issued</th>
                <th>Download</th>
              </tr>
            </thead>
            <tbody>
              {subscription.invoices.map((inv) => (
                <tr key={inv.invoiceNumber}>
                  <td>{inv.invoiceNumber}</td>
                  <td>NPR {inv.amount?.toLocaleString()}</td>
                  <td>{inv.status}</td>
                  <td>{new Date(inv.issuedAt).toLocaleDateString("en-NP")}</td>
                  <td>
                    {inv.downloadUrl && (
                      <a href={inv.downloadUrl} target="_blank" rel="noreferrer" className="sa-btn-sm">
                        PDF
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Audit logs */}
      <div className="sa-card">
        <h3>Activity Log</h3>
        <AuditLogFeed logs={auditLogs} />
      </div>

      {showPlanModal && (
        <PlanChangeModal
          centerId={centerId}
          currentPlan={subscription?.plan}
          onClose={() => setShowPlanModal(false)}
          onSuccess={() => { setShowPlanModal(false); load(); }}
        />
      )}
    </div>
  );
}
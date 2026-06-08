// client/src/features/billing/components/DomainSetup.jsx

import { useEffect, useState } from "react";
import { domainApi } from "../../domain/services/domain.api";
import { toast } from "react-hot-toast";

export default function DomainSetup() {
  const [domain, setDomain] = useState(null);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  async function load() {
    const data = await domainApi.getStatus();
    setDomain(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleInitiate() {
    if (!inputVal.trim()) return;
    try {
      const record = await domainApi.initiate(inputVal.trim());
      setDomain(record);
      toast.success("Domain initiated. Add the TXT record to your DNS.");
    } catch (err) {
      toast.error(err.message || "Failed to initiate domain.");
    }
  }

  async function handleVerify() {
    setChecking(true);
    try {
      const result = await domainApi.verify();
      if (result.verified) {
        toast.success("Domain verified! ✅");
      } else {
        toast.error("Verification failed. Make sure the TXT record is added.");
      }
      setDomain(result.record);
    } catch {
      toast.error("Verification check failed.");
    } finally {
      setChecking(false);
    }
  }

  async function handleRemove() {
    if (!window.confirm("Remove your custom domain?")) return;
    try {
      await domainApi.remove();
      setDomain(null);
      setInputVal("");
      toast.success("Domain removed.");
    } catch {
      toast.error("Failed to remove domain.");
    }
  }

  if (loading) return null;

  return (
    <div className="billing-card">
      <h3>Custom Domain</h3>

      {!domain ? (
        <div className="domain-setup">
          <p className="domain-hint">
            Connect your own domain (e.g., <code>mygym.com</code>) to serve
            your center on a custom URL.
          </p>
          <div className="domain-input-row">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="yourdomain.com"
              className="billing-input"
            />
            <button className="billing-btn" onClick={handleInitiate}>
              Connect Domain
            </button>
          </div>
        </div>
      ) : (
        <div className="domain-status">
          <div className="domain-info-row">
            <span className="domain-label">Domain</span>
            <code>{domain.domain}</code>
          </div>
          <div className="domain-info-row">
            <span className="domain-label">Status</span>
            <span className={`domain-badge ${domain.status}`}>
              {domain.status === "verified" ? "✅ Verified" :
               domain.status === "pending" ? "⏳ Pending" : "❌ Failed"}
            </span>
          </div>

          {domain.status !== "verified" && (
            <div className="domain-instructions">
              <p>Add this TXT record to your DNS provider:</p>
              <div className="domain-txt-record">
                <span className="txt-type">TXT</span>
                <code className="txt-value">{domain.verificationToken}</code>
              </div>
              <p className="domain-hint">
                DNS changes can take up to 48 hours to propagate.
              </p>
              <button
                className="billing-btn"
                onClick={handleVerify}
                disabled={checking}
              >
                {checking ? "Checking..." : "Check Verification"}
              </button>
            </div>
          )}

          {domain.status === "failed" && domain.failReason && (
            <p className="domain-error">{domain.failReason}</p>
          )}

          <button
            className="billing-btn danger"
            onClick={handleRemove}
          >
            Remove Domain
          </button>
        </div>
      )}
    </div>
  );
}
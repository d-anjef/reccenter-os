// client/src/features/superadmin/pages/BroadcastPage.jsx

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { superadminApi } from '../services/superadmin.api'
import '../superadmin.styles.css'

const TARGET_ROLES = [
  { value: '',           label: 'Everyone (all roles)' },
  { value: 'owner',      label: 'Center Owners only'   },
  { value: 'staff',      label: 'Staff only'           },
  { value: 'member',     label: 'Members only'         },
]

const TARGET_PLANS = [
  { value: '',           label: 'All plans'        },
  { value: 'trial',      label: 'Trial users'      },
  { value: 'starter',    label: 'Starter plan'     },
  { value: 'pro',        label: 'Pro plan'         },
  { value: 'enterprise', label: 'Enterprise plan'  },
]

export default function BroadcastPage() {
  const [form, setForm] = useState({
    subject:    '',
    message:    '',
    targetRole: '',
    targetPlan: '',
  })
  const [loading, setLoading]     = useState(false)
  const [lastResult, setLastResult] = useState(null)
  const [preview, setPreview]     = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setLastResult(null)
  }

  const estimateRecipients = () => {
    if (!form.targetRole && !form.targetPlan) return 'All platform users'
    const parts = []
    if (form.targetRole) parts.push(form.targetRole + 's')
    if (form.targetPlan) parts.push('on ' + form.targetPlan + ' plan')
    return parts.join(' ')
  }

  const handleSend = async () => {
    if (!form.subject.trim()) {
      toast.error('Subject is required')
      return
    }
    if (!form.message.trim() || form.message.trim().length < 20) {
      toast.error('Message must be at least 20 characters')
      return
    }

    const confirmed = window.confirm(
      `Send this broadcast to: ${estimateRecipients()}?\n\n` +
      `Subject: ${form.subject}\n\n` +
      'This will send real emails. Proceed?'
    )
    if (!confirmed) return

    setLoading(true)
    try {
      const result = await superadminApi.sendBroadcast(form)
      setLastResult(result)
      toast.success(`Broadcast sent to ${result.sent} users!`)
      setForm((f) => ({ ...f, subject: '', message: '' }))
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send broadcast')
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardShell>
      <div className="sa-page">
        <div className="sa-page-header">
          <div>
            <h1>Email Broadcast</h1>
            <span className="sa-muted">
              Send announcements to platform users
            </span>
          </div>
        </div>

        <div className="sa-broadcast-layout">
          {/* Compose form */}
          <div className="sa-broadcast-form">
            {/* Targeting */}
            <div className="sa-card" style={{ marginBottom: 20 }}>
              <h3 style={{ marginBottom: 16 }}>Audience</h3>

              <div className="sa-form-grid">
                <div>
                  <label className="sa-form-label">Target Role</label>
                  <select
                    name="targetRole"
                    value={form.targetRole}
                    onChange={handleChange}
                    className="sa-select"
                    style={{ width: '100%' }}
                  >
                    {TARGET_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="sa-form-label">Filter by Plan</label>
                  <select
                    name="targetPlan"
                    value={form.targetPlan}
                    onChange={handleChange}
                    className="sa-select"
                    style={{ width: '100%' }}
                  >
                    {TARGET_PLANS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sa-broadcast-audience">
                <span className="sa-broadcast-audience-label">
                  Sending to:
                </span>
                <span className="sa-broadcast-audience-target">
                  {estimateRecipients()}
                </span>
              </div>
            </div>

            {/* Compose */}
            <div className="sa-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 16,
                }}
              >
                <h3>Compose Message</h3>
                <button
                  type="button"
                  className="sa-btn-sm"
                  onClick={() => setPreview((v) => !v)}
                >
                  {preview ? 'Edit' : 'Preview'}
                </button>
              </div>

              {!preview ? (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <label className="sa-form-label">Subject *</label>
                    <input
                      type="text"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="e.g. Important platform update"
                      className="sa-input"
                      style={{ width: '100%', marginTop: 6 }}
                    />
                  </div>

                  <div>
                    <label className="sa-form-label">
                      Message *
                      <span
                        style={{
                          color: '#8a8a8a',
                          fontWeight: 400,
                          marginLeft: 8,
                        }}
                      >
                        Plain text. Use line breaks for paragraphs.
                      </span>
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder={
                        "Write your message here...\n\n" +
                        "You can use multiple paragraphs.\n\n" +
                        "Recipient's name is auto-inserted at the top."
                      }
                      className="sa-textarea"
                      rows={10}
                      style={{ marginTop: 6 }}
                    />
                    <div
                      style={{
                        fontSize: 12,
                        color: '#8a8a8a',
                        marginTop: 6,
                        textAlign: 'right',
                      }}
                    >
                      {form.message.length} characters
                    </div>
                  </div>
                </>
              ) : (
                <div className="sa-broadcast-preview">
                  <div className="sa-preview-header">
                    <div className="sa-preview-brand">
                      <div className="sa-preview-mark">R</div>
                      <strong>RecCenterOS</strong>
                    </div>
                  </div>
                  <h3 className="sa-preview-subject">
                    {form.subject || '(No subject)'}
                  </h3>
                  <div className="sa-preview-salutation">
                    Hi [Recipient Name],
                  </div>
                  <div className="sa-preview-body">
                    {form.message || '(No message)'}
                  </div>
                  <div className="sa-preview-footer">
                    This message was sent by the RecCenterOS team.
                    Contact support@reccenteros.xyz for questions.
                  </div>
                </div>
              )}

              <button
                type="button"
                className="sa-btn"
                style={{ width: '100%', marginTop: 20 }}
                onClick={handleSend}
                disabled={loading || !form.subject || !form.message}
              >
                {loading ? (
                  <>
                    <span className="pb-spinner" style={{ borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} />
                    Sending...
                  </>
                ) : (
                  '📤 Send Broadcast'
                )}
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="sa-broadcast-sidebar">
            {/* Last result */}
            {lastResult && (
              <div className="sa-card sa-broadcast-result">
                <h4>✅ Broadcast Sent</h4>
                <div className="sa-result-stats">
                  <div className="sa-result-stat">
                    <div className="sa-result-value">{lastResult.totalRecipients}</div>
                    <div className="sa-result-label">Recipients</div>
                  </div>
                  <div className="sa-result-stat">
                    <div className="sa-result-value" style={{ color: '#16a34a' }}>
                      {lastResult.sent}
                    </div>
                    <div className="sa-result-label">Sent</div>
                  </div>
                  <div className="sa-result-stat">
                    <div
                      className="sa-result-value"
                      style={{ color: lastResult.failed > 0 ? '#dc2626' : '#8a8a8a' }}
                    >
                      {lastResult.failed}
                    </div>
                    <div className="sa-result-label">Failed</div>
                  </div>
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="sa-card">
              <h4 style={{ marginBottom: 14 }}>📋 Tips</h4>
              <ul className="sa-tips">
                <li>Recipient name is auto-inserted as &quot;Hi [Name],&quot;</li>
                <li>Use plain text — no HTML needed</li>
                <li>Keep messages concise and actionable</li>
                <li>Test with a specific role before sending to everyone</li>
                <li>Emails are sent in batches — large lists take a few minutes</li>
                <li>All broadcasts are logged in Audit Logs</li>
              </ul>
            </div>

            {/* Warning */}
            <div className="sa-broadcast-warning">
              <div className="sa-warning-icon">⚠</div>
              <div>
                <strong>Irreversible action</strong>
                <p>
                  Emails cannot be recalled once sent. Always preview before
                  sending to large audiences.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
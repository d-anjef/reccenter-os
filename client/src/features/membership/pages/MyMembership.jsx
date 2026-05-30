import { useState, useEffect } from 'react'
import { Link }                from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import '../membership.styles.css'

const STATUS_BADGES = {
  active   : 'badge-success',
  expired  : 'badge-danger',
  suspended: 'badge-warning',
  frozen   : 'badge-info',
  cancelled: 'badge-muted',
}

const MyMembership = () => {
  const [memberships, setMemberships] = useState([])
  const [isLoading, setIsLoading]     = useState(true)

  useEffect(() => {
    const fetchMemberships = async () => {
      try {
        const response = await axiosInstance.get('/memberships/my')
        setMemberships(response.data?.data?.memberships ?? [])
      } catch {
        setMemberships([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchMemberships()
  }, [])

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">My Membership</h1>
        <Link to="/member/plans" className="btn btn-primary btn-sm">
          View Plans
        </Link>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : memberships.length > 0 ? (
        <div className="flex-col" style={{ gap: '16px' }}>
          {memberships.map((membership) => (
            <div key={membership._id} className="membership-card">
              <div className="membership-card-header">
                <div>
                  <div className="membership-plan-name">{membership.planName}</div>
                  <div className="text-sm text-muted" style={{ textTransform: 'capitalize' }}>
                    {membership.planType} plan
                  </div>
                </div>
                <span className={'badge ' + (STATUS_BADGES[membership.status] ?? 'badge-muted')}>
                  {membership.status}
                </span>
              </div>

              <div className="plan-facilities">
                {membership.facilityTypes?.map((type) => (
                  <span key={type} className="plan-facility-tag">{type}</span>
                ))}
              </div>

              <div className="membership-dates">
                <div className="membership-date-item">
                  <span className="membership-date-label">Start Date</span>
                  <span className="membership-date-value">{membership.startDate}</span>
                </div>
                <div className="membership-date-item">
                  <span className="membership-date-label">Expiry Date</span>
                  <span className="membership-date-value">{membership.expiryDate}</span>
                </div>
                <div className="membership-date-item">
                  <span className="membership-date-label">Amount Paid</span>
                  <span className="membership-date-value">Rs. {membership.amountPaid?.toLocaleString()}</span>
                </div>
              </div>

              {membership.isFrozen && (
                <div className="auth-alert auth-alert-info mt-4" style={{
                  background: 'var(--color-info-bg)',
                  border: '1px solid rgba(59,130,246,0.2)',
                  color: 'var(--color-info)',
                  fontSize: '13px',
                }}>
                  ❄️ Membership is frozen until {membership.frozenUntil}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏷️</div>
          <h3 style={{ color: 'var(--color-text)' }}>No active membership</h3>
          <p className="text-muted text-sm mb-4">You don&apos;t have any memberships yet.</p>
          <Link to="/member/plans" className="btn btn-primary">
            Browse Plans
          </Link>
        </div>
      )}
    </DashboardShell>
  )
}

export default MyMembership
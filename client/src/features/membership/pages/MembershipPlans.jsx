import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../membership.styles.css'

const MembershipPlans = () => {
  const navigate                = useNavigate()
  const [plans, setPlans]       = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await axiosInstance.get('/memberships/plans')
        setPlans(response.data?.data?.plans ?? [])
      } catch {
        setPlans([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchPlans()
  }, [])

  const handlePurchase = async (planId) => {
    try {
      await axiosInstance.post('/memberships', {
        planId,
        paymentMethod: 'cash',
      })
      toast.success('Membership purchased successfully!')
      navigate('/member/membership')
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Purchase failed')
    }
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Membership Plans</h1>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : plans.length > 0 ? (
        <div className="plan-cards">
          {plans.map((plan, index) => (
            <div
              key={plan._id}
              className={'plan-card' + (index === 1 ? ' plan-popular' : '')}
            >
              {index === 1 && <div className="plan-popular-badge">Most Popular</div>}

              <div className="plan-name">{plan.name}</div>
              <div className="plan-type">{plan.planType}</div>

              <div className="plan-price">
                <span className="plan-price-amount">Rs. {plan.price?.toLocaleString()}</span>
                <span className="plan-price-period">/ {plan.planType}</span>
              </div>

              <div className="plan-facilities">
                {plan.facilityTypes?.map((type) => (
                  <span key={type} className="plan-facility-tag">{type}</span>
                ))}
              </div>

              {plan.features?.length > 0 && (
                <div className="plan-features">
                  {plan.features.map((feature, i) => (
                    <div key={i} className="plan-feature">
                      <span className="plan-feature-check">✓</span>
                      {feature}
                    </div>
                  ))}
                </div>
              )}

              {plan.description && (
                <p className="text-muted text-sm mb-4">{plan.description}</p>
              )}

              <button
                className={'btn btn-full ' + (index === 1 ? 'btn-primary' : 'btn-ghost')}
                onClick={() => handlePurchase(plan._id)}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏷️</div>
          <h3 style={{ color: 'var(--color-text)' }}>No plans available</h3>
          <p className="text-muted text-sm">Membership plans haven&apos;t been set up yet.</p>
        </div>
      )}
    </DashboardShell>
  )
}

export default MembershipPlans
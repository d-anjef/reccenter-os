import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance           from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import { CheckIcon, TagIcon, ArrowRightIcon } from '../components/MembershipIcons.jsx'
import '../membership.styles.css'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const PlanSkeleton = () => (
  <div
    style={{
      height        : 360,
      borderRadius  : 16,
      background    : 'linear-gradient(90deg,#f5f5f5 25%,#fafafa 50%,#f5f5f5 75%)',
      backgroundSize: '800px 100%',
      animation     : 'mem-shimmer 1.4s ease-in-out infinite',
    }}
  />
)

// ─── Main Component ───────────────────────────────────────────────────────────

const MembershipPlans = () => {
  const navigate                = useNavigate()
  const [plans, setPlans]       = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(null)

  useEffect(() => {
    axiosInstance.get('/memberships/plans')
      .then((res) => setPlans(res.data?.data?.plans ?? []))
      .catch(() => setPlans([]))
      .finally(() => setIsLoading(false))
  }, [])

  const handlePurchase = async (planId, planName) => {
    setPurchasing(planId)
    try {
      await axiosInstance.post('/memberships', {
        planId,
        paymentMethod: 'cash',
      })
      toast.success(`${planName} membership purchased!`)
      navigate('/member/membership')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Purchase failed')
    } finally {
      setPurchasing(null)
    }
  }

  return (
    <DashboardShell>
      <div className="mem-root">
        <div className="mem-page">

          {/* ── Header ── */}
          <div className="mem-header">
            <div className="mem-header-left">
              <span className="mem-eyebrow">Membership</span>
              <h1 className="mem-title">Choose a Plan</h1>
              <p className="mem-subtitle">
                Unlock unlimited access to your favourite facilities
              </p>
            </div>
          </div>

          {/* ── Plans ── */}
          {isLoading ? (
            <div className="plan-cards">
              {[0,1,2].map((i) => (
                <PlanSkeleton key={i} />
              ))}
            </div>
          ) : plans.length > 0 ? (
            <div className="plan-cards">
              {plans.map((plan, index) => {
                const isPopular = index === 1
                const isBuying  = purchasing === plan._id

                return (
                  <div
                    key={plan._id}
                    className={`plan-card${isPopular ? ' plan-popular' : ''}`}
                  >
                    {isPopular && (
                      <div className="plan-popular-badge">Most Popular</div>
                    )}

                    {/* Name */}
                    <div className="plan-name">{plan.name}</div>

                    {/* Type */}
                    <div className="plan-type">{plan.planType}</div>

                    {/* Price */}
                    <div className="plan-price">
                      <span className="plan-price-amount">
                        Rs {plan.price?.toLocaleString()}
                      </span>
                      <span className="plan-price-period">
                        / {plan.planType}
                      </span>
                    </div>

                    {/* Facilities */}
                    {plan.facilityTypes?.length > 0 && (
                      <div className="plan-facilities">
                        {plan.facilityTypes.map((t) => (
                          <span key={t} className="mem-facility-tag">{t}</span>
                        ))}
                      </div>
                    )}

                    {/* Features */}
                    {plan.features?.length > 0 && (
                      <div className="plan-features">
                        {plan.features.map((feat, i) => (
                          <div key={i} className="plan-feature">
                            <span className="plan-feature-check">
                              <CheckIcon />
                            </span>
                            {feat}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Description */}
                    {plan.description && (
                      <p style={{
                        fontSize    : 13,
                        color       : 'var(--mem-text-3)',
                        margin      : 0,
                        lineHeight  : 1.5,
                        letterSpacing: '-0.01em',
                      }}>
                        {plan.description}
                      </p>
                    )}

                    {/* CTA */}
                    <button
                      className={`mem-btn mem-btn-lg mem-btn-full${isPopular ? ' mem-btn-primary' : ' mem-btn-ghost'}`}
                      onClick={() => handlePurchase(plan._id, plan.name)}
                      disabled={isBuying}
                      style={{ marginTop: 'auto' }}
                    >
                      {isBuying ? 'Processing…' : 'Get Started'}
                      {!isBuying && <ArrowRightIcon />}
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mem-empty">
              <div className="mem-empty-icon"><TagIcon /></div>
              <div className="mem-empty-title">No plans available</div>
              <div className="mem-empty-desc">
                Membership plans haven't been set up for your center yet.
              </div>
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default MembershipPlans
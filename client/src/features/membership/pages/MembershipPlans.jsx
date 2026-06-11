import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance           from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import { CheckIcon, TagIcon, ArrowRightIcon } from '../components/MembershipIcons.jsx'
import PurchasePaymentModal    from '../components/PurchasePaymentModal.jsx'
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
  const navigate                    = useNavigate()
  const [plans, setPlans]           = useState([])
  const [isLoading, setIsLoading]   = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)   // ⭐ plan picked for purchase

  useEffect(() => {
    axiosInstance.get('/memberships/plans')
      .then((res) => setPlans(res.data?.data?.plans ?? []))
      .catch(() => setPlans([]))
      .finally(() => setIsLoading(false))
  }, [])

  // Triggered by clicking "Get Started" on a plan card
  const openPaymentModal = (plan) => {
    setSelectedPlan(plan)
  }

  const closePaymentModal = () => {
    if (purchasing) return // don't close mid-request
    setSelectedPlan(null)
  }
const handleConfirmPurchase = async (paymentMethod) => {
  if (!selectedPlan) return

  setPurchasing(true)
  try {
    const res = await axiosInstance.post('/memberships', {
      planId       : selectedPlan._id,
      paymentMethod,
    })

    const data       = res.data?.data
    const booking    = data?.booking
    const membership = data?.membership
    const amount     = data?.amount ?? selectedPlan.price

    if (!booking?._id) {
      toast.error('Could not create booking — try again')
      return
    }

    // Use BOOKING id (not membership id) for payment context
    const paymentCtx = {
      referenceType: 'booking',           // ← booking, not membership
      bookingId    : booking._id,         // ← booking._id, not membership._id
      amount,
      facility     : selectedPlan.name,
      date         : new Date().toISOString().split('T')[0],
    }

    setSelectedPlan(null)

    switch (paymentMethod) {
      case 'cash':
        navigate('/member/payment/cash', { state: paymentCtx })
        break
      case 'esewa':
        navigate('/member/payment/esewa', { state: paymentCtx })
        break
      case 'khalti':
        navigate('/member/payment/khalti', { state: paymentCtx })
        break
      case 'bank_transfer':
        navigate('/member/payment/bank-transfer', { state: paymentCtx })
        break
      default:
        toast.error('Unknown payment method')
    }
  } catch (err) {
    toast.error(err.response?.data?.message ?? 'Purchase failed')
  } finally {
    setPurchasing(false)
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

                return (
                  <div
                    key={plan._id}
                    className={`plan-card${isPopular ? ' plan-popular' : ''}`}
                  >
                    {isPopular && (
                      <div className="plan-popular-badge">Most Popular</div>
                    )}

                    <div className="plan-name">{plan.name}</div>
                    <div className="plan-type">{plan.planType}</div>

                    <div className="plan-price">
                      <span className="plan-price-amount">
                        Rs {plan.price?.toLocaleString()}
                      </span>
                      <span className="plan-price-period">
                        / {plan.planType}
                      </span>
                    </div>

                    {plan.facilityTypes?.length > 0 && (
                      <div className="plan-facilities">
                        {plan.facilityTypes.map((t) => (
                          <span key={t} className="mem-facility-tag">{t}</span>
                        ))}
                      </div>
                    )}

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

                    <button
                      className={`mem-btn mem-btn-lg mem-btn-full${isPopular ? ' mem-btn-primary' : ' mem-btn-ghost'}`}
                      onClick={() => openPaymentModal(plan)}
                      style={{ marginTop: 'auto' }}
                    >
                      Get Started
                      <ArrowRightIcon />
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

      {/* ── Payment Modal ── */}
      {selectedPlan && (
        <PurchasePaymentModal
          plan={selectedPlan}
          isLoading={purchasing}
          onConfirm={handleConfirmPurchase}
          onClose={closePaymentModal}
        />
      )}
    </DashboardShell>
  )
}

export default MembershipPlans
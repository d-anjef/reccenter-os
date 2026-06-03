// client/src/features/tenant/components/PlansShowcase.jsx
// Reads section labels from tenant.landingPage.sectionLabels

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'
import axiosInstance from '../../../services/axiosInstance'

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const formatPlanType = (type) => {
  if (!type) return ''
  return type.charAt(0).toUpperCase() + type.slice(1)
}

const PlansShowcase = () => {
  const { tenant }     = useTenant()
  const [plans, setPlans] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const labels = tenant?.landingPage?.sectionLabels ?? {}
  const eyebrow = labels.plansEyebrow ?? 'Membership'
  const heading = labels.plansHeading ?? 'Choose a plan that fits your goals'
  const intro   = labels.plansIntro ??
    'Flexible options for casual visitors and serious athletes. Cancel or change anytime.'

  useEffect(() => {
    const load = async () => {
      try {
        const response = await axiosInstance.get('/memberships/plans/public')
        setPlans(response.data?.data?.plans ?? [])
      } catch {
        setPlans([])
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const popularIndex = (() => {
    const flagged = plans.findIndex((p) => p.isPopular)
    if (flagged !== -1) return flagged
    if (plans.length >= 3) return 1
    return -1
  })()

  return (
    <section className="tp-section">
      <div className="tp-container">

        <div className="section-header">
          <p className="tp-eyebrow">{eyebrow}</p>
          <h2 className="tp-h2">{heading}</h2>
          <p className="tp-lead tp-mt-3">{intro}</p>
        </div>

        {isLoading ? (
          <div className="plans-loading">
            {[1, 2, 3].map((i) => (
              <div key={i} className="plans-skeleton" />
            ))}
          </div>
        ) : plans.length > 0 ? (
          <div className="plans-grid">
            {plans.map((plan, index) => {
              const isPopular = index === popularIndex

              return (
                <div
                  key={plan._id}
                  className={'plan-card-public' + (isPopular ? ' is-popular' : '')}
                >
                  {isPopular && (
                    <div className="plan-card-public-badge">Most Popular</div>
                  )}

                  <div className="plan-card-public-header">
                    <h3 className="tp-h3 plan-card-public-name">{plan.name}</h3>
                    {plan.description && (
                      <p className="tp-text-sm tp-text-muted">{plan.description}</p>
                    )}
                  </div>

                  <div className="plan-card-public-price">
                    <span className="plan-card-public-currency">Rs.</span>
                    <span className="plan-card-public-amount">
                      {plan.price?.toLocaleString()}
                    </span>
                    <span className="plan-card-public-period">
                      / {formatPlanType(plan.planType)}
                    </span>
                  </div>

                  {plan.facilityTypes?.length > 0 && (
                    <div className="plan-card-public-facilities">
                      {plan.facilityTypes.map((type) => (
                        <span key={type} className="plan-card-public-tag">{type}</span>
                      ))}
                    </div>
                  )}

                  {plan.features?.length > 0 && (
                    <ul className="plan-card-public-features">
                      {plan.features.map((feature, i) => (
                        <li key={i}>
                          <span className="plan-card-public-check"><CheckIcon /></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  <Link
                    to="/auth/register"
                    className={'tp-btn tp-btn-lg ' + (isPopular ? 'tp-btn-primary' : 'tp-btn-secondary')}
                    style={{ width: '100%' }}
                  >
                    Get Started
                  </Link>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="showcase-empty">
            <p className="tp-text-muted">
              Membership plans will appear here once they are configured.
            </p>
          </div>
        )}

      </div>
    </section>
  )
}

export default PlansShowcase
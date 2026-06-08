// marketing/app/pricing/page.tsx

import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, X } from 'lucide-react'
import { PLANS, SITE, FAQS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Pricing — Simple plans for every center',
  description:
    'Transparent pricing for recreation centers in Nepal. Start free, upgrade when you grow. Plans from NPR 3,000/month.',
}

const COMPARISON_FEATURES = [
  {
    category: 'Facilities & Staff',
    items: [
      { label: 'Facilities', trial: '2', starter: '3', pro: '10', enterprise: 'Unlimited' },
      { label: 'Staff accounts', trial: '3', starter: '5', pro: '15', enterprise: 'Unlimited' },
      { label: 'Member capacity', trial: '∞', starter: '∞', pro: '∞', enterprise: '∞' },
    ],
  },
  {
    category: 'Bookings',
    items: [
      { label: 'Online bookings', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Recurring bookings', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Group bookings', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Event/tournament management', trial: true, starter: true, pro: true, enterprise: true },
    ],
  },
  {
    category: 'Payments',
    items: [
      { label: 'Khalti integration', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'eSewa integration', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Bank transfer', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Cash tracking', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'PDF invoices', trial: true, starter: true, pro: true, enterprise: true },
    ],
  },
  {
    category: 'Members',
    items: [
      { label: 'Member registration', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'QR check-in', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Membership plans', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Loyalty rewards', trial: true, starter: true, pro: true, enterprise: true },
    ],
  },
  {
    category: 'Reports & Analytics',
    items: [
      { label: 'Basic reports', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Advanced analytics', trial: false, starter: false, pro: true, enterprise: true },
      { label: 'Custom dashboards', trial: false, starter: false, pro: false, enterprise: true },
      { label: 'CSV export', trial: true, starter: true, pro: true, enterprise: true },
    ],
  },
  {
    category: 'Branding & Customization',
    items: [
      { label: 'Custom subdomain', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Custom domain', trial: false, starter: false, pro: true, enterprise: true },
      { label: 'Landing page editor', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'White-label option', trial: false, starter: false, pro: false, enterprise: true },
    ],
  },
  {
    category: 'Support',
    items: [
      { label: 'Email support', trial: true, starter: true, pro: true, enterprise: true },
      { label: 'Priority support', trial: false, starter: false, pro: true, enterprise: true },
      { label: 'Dedicated account manager', trial: false, starter: false, pro: false, enterprise: true },
      { label: 'Onboarding training', trial: false, starter: true, pro: true, enterprise: true },
    ],
  },
]

function FeatureCell({ value }: { value: boolean | string }) {
  if (typeof value === 'boolean') {
    return value ? (
      <Check size={18} className="text-green-600 mx-auto" />
    ) : (
      <X size={18} className="text-gray-300 mx-auto" />
    )
  }
  return <span className="text-sm font-medium text-gray-900">{value}</span>
}

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Pricing
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-5 leading-tight">
            One platform.
            <br />
            <span className="text-gray-400">Honest pricing.</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Pick a plan that fits your size. Upgrade or downgrade anytime.
            No setup fees, no hidden costs.
          </p>
        </div>
      </section>

      {/* Plan cards */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                'bg-white rounded-2xl p-6 border-2 flex flex-col',
                plan.highlighted
                  ? 'border-gray-900 shadow-xl relative'
                  : 'border-gray-200'
              )}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}

              <div className="mb-5">
                <h3 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h3>
                <p className="text-xs text-gray-500">{plan.description}</p>
              </div>

              <div className="mb-6">
                <div className="text-3xl font-bold text-gray-900">{plan.priceLabel}</div>
                <div className="text-xs text-gray-500 mt-1">{plan.duration}</div>
              </div>

              <ul className="space-y-2.5 mb-7 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {plan.id === 'enterprise' ? (
                <Link
                  href="/contact"
                  className="block text-center py-2.5 rounded-lg font-semibold text-sm border-2 border-gray-300 text-gray-900 hover:border-gray-400 transition-colors"
                >
                  {plan.cta}
                </Link>
              ) : (
                <a
                  href={`${SITE.appUrl}/auth/register`}
                  className={cn(
                    'block text-center py-2.5 rounded-lg font-semibold text-sm transition-colors',
                    plan.highlighted
                      ? 'bg-gray-900 text-white hover:bg-gray-800'
                      : 'border-2 border-gray-300 text-gray-900 hover:border-gray-400'
                  )}
                >
                  {plan.cta}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Compare features in detail
            </h2>
            <p className="text-gray-600">Everything included in each plan.</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {/* Header row */}
            <div className="grid grid-cols-5 gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200 sticky top-16 z-10">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Feature
              </div>
              {PLANS.map((p) => (
                <div key={p.id} className="text-center">
                  <div className="font-bold text-sm text-gray-900">{p.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{p.priceLabel}</div>
                </div>
              ))}
            </div>

            {/* Feature rows */}
            {COMPARISON_FEATURES.map((category) => (
              <div key={category.category}>
                <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
                  <div className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    {category.category}
                  </div>
                </div>
                {category.items.map((item, idx) => (
                  <div
                    key={item.label}
                    className={cn(
                      'grid grid-cols-5 gap-4 px-6 py-4 items-center',
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    )}
                  >
                    <div className="text-sm text-gray-700">{item.label}</div>
                    <div className="text-center"><FeatureCell value={item.trial} /></div>
                    <div className="text-center"><FeatureCell value={item.starter} /></div>
                    <div className="text-center"><FeatureCell value={item.pro} /></div>
                    <div className="text-center"><FeatureCell value={item.enterprise} /></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Pricing questions
            </h2>
            <p className="text-gray-600">Quick answers to common questions.</p>
          </div>

          <div className="space-y-4">
            {FAQS.slice(0, 5).map((faq, i) => (
              <details
                key={i}
                className="bg-white border border-gray-200 rounded-xl p-5 group"
              >
                <summary className="font-semibold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                  {faq.q}
                  <span className="text-gray-400 group-open:rotate-45 transition-transform text-xl">
                    +
                  </span>
                </summary>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-gray-900 rounded-3xl px-8 py-14 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Start free. Upgrade when ready.
          </h2>
          <p className="text-gray-300 mb-8">
            Try every feature for 14 days. No credit card required.
          </p>
          <a
            href={`${SITE.appUrl}/auth/register`}
            className="inline-block bg-white text-gray-900 px-8 py-3.5 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Start Free Trial
          </a>
        </div>
      </section>
    </>
  )
}
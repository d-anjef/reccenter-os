// marketing/app/features/page.tsx

import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Features — Everything your center needs',
  description:
    'Bookings, payments, members, analytics, events, and more. All built specifically for recreation centers in Nepal.',
}

const FEATURE_GROUPS = [
  {
    eyebrow: 'Bookings',
    title: 'Smart, real-time slot management',
    description:
      'Members book any facility online. The system prevents double bookings, handles group rates, and supports recurring weekly schedules.',
    bullets: [
      'Real-time availability calendar',
      'Recurring weekly bookings',
      'Group bookings with auto-discounts',
      'Multi-facility support (futsal, gym, pool)',
      'Past-time slots auto-blocked',
      'Conflict detection during creation',
    ],
    image: '📅',
  },
  {
    eyebrow: 'Payments',
    title: 'Get paid the way Nepal pays',
    description:
      'Accept payments through Khalti, eSewa, bank transfer, or cash. Every transaction is tracked, invoiced, and reconciled automatically.',
    bullets: [
      'Khalti integration (instant)',
      'eSewa integration (instant)',
      'Bank transfer with proof upload',
      'Cash tracking with staff verification',
      'Auto-generated PDF invoices',
      'Refund management',
    ],
    image: '💳',
  },
  {
    eyebrow: 'Members',
    title: 'Treat members like VIPs',
    description:
      'From sign-up to attendance tracking. QR codes for fast check-ins, membership renewals, and automatic loyalty rewards.',
    bullets: [
      'Self-service member registration',
      'Owner approval workflow',
      'QR code check-in system',
      'Membership expiry alerts',
      'Loyalty points & free rewards',
      'Member profile + history',
    ],
    image: '👥',
  },
  {
    eyebrow: 'Operations',
    title: 'Run your business, not your spreadsheets',
    description:
      'Staff get role-based dashboards. Owners see everything. Tournament mode, staff shifts, walk-in tracking — all built in.',
    bullets: [
      'Role-based access (owner, staff, facility-specific)',
      'Today\'s bookings dashboard',
      'Walk-in customer tracking',
      'Staff shift scheduling',
      'Event/tournament mode',
      'Holiday and operating hours',
    ],
    image: '⚙️',
  },
  {
    eyebrow: 'Analytics',
    title: 'See what\'s working at a glance',
    description:
      'Revenue, utilization, member growth, payment breakdowns. Make decisions backed by your real numbers.',
    bullets: [
      'Daily/weekly/monthly revenue charts',
      'Facility utilization heatmaps',
      'Member growth tracking',
      'Top members report',
      'Payment method breakdown',
      'CSV export for any report',
    ],
    image: '📊',
  },
  {
    eyebrow: 'Branding',
    title: 'Your brand, your domain',
    description:
      'Get a custom subdomain instantly. On Pro and Enterprise, use your own domain like mygym.com. Customize colors, logo, hero text.',
    bullets: [
      'Custom subdomain (mygym.reccenteros.com)',
      'Custom domain support (Pro+)',
      'Landing page editor',
      'Logo and color customization',
      'Gallery and testimonials',
      'FAQ section management',
    ],
    image: '🎨',
  },
]

export default function FeaturesPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Features
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-5 leading-tight">
            Built for the way
            <br />
            <span className="text-gray-400">recreation centers work.</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Every feature designed from real conversations with center owners in
            Nepal. No fluff, no enterprise bloat.
          </p>
        </div>
      </section>

      {/* Feature sections */}
      {FEATURE_GROUPS.map((group, idx) => (
        <section
          key={group.title}
          className={`py-20 px-4 sm:px-6 lg:px-8 ${
            idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
          }`}
        >
          <div className="max-w-6xl mx-auto">
            <div
              className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${
                idx % 2 === 0 ? '' : 'lg:grid-flow-dense'
              }`}
            >
              {/* Content */}
              <div className={idx % 2 === 0 ? '' : 'lg:col-start-2'}>
                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                  {group.eyebrow}
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-5 leading-tight">
                  {group.title}
                </h2>
                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                  {group.description}
                </p>
                <ul className="space-y-2.5">
                  {group.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 text-gray-700"
                    >
                      <Check
                        size={18}
                        className="text-green-600 flex-shrink-0 mt-0.5"
                      />
                      <span className="text-sm">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual placeholder */}
              <div
                className={idx % 2 === 0 ? '' : 'lg:col-start-1 lg:row-start-1'}
              >
                <div className="aspect-square max-w-md mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl border border-gray-300 flex items-center justify-center">
                  <div className="text-8xl">{group.image}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Final CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-gray-900 rounded-3xl px-8 py-14 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            See it in action
          </h2>
          <p className="text-gray-300 mb-8 max-w-xl mx-auto">
            Start your free trial and explore every feature. No credit card
            required, no commitment.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={`${SITE.appUrl}/auth/register`}
              className="inline-flex items-center justify-center gap-2 bg-white text-gray-900 px-7 py-3.5 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Free Trial
              <ArrowRight size={18} />
            </a>
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-2 text-white border border-white/30 px-7 py-3.5 rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Book a Demo
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
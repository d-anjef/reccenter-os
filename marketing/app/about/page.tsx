// marketing/app/about/page.tsx

import type { Metadata } from 'next'
import Link from 'next/link'
import { Mail, MapPin, Phone, Heart, Zap, Shield } from 'lucide-react'
import { SITE, COMPANY } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'About — Built in Nepal, for Nepal',
  description:
    'Our story: why we built RecCenterOS to help recreation centers in Nepal run better businesses.',
}

const VALUES = [
  {
    icon: Heart,
    title: 'Built for real centers',
    desc: 'Every feature came from conversations with actual owners. No assumptions, no copying foreign software.',
  },
  {
    icon: Zap,
    title: 'Speed over polish',
    desc: 'We ship updates weekly. If something is broken, we fix it. If you need a feature, we listen.',
  },
  {
    icon: Shield,
    title: 'Your data is yours',
    desc: 'No selling data. No surprise fees. Cancel anytime and export everything. We are partners, not landlords.',
  },
]

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            About us
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-5 leading-tight">
            Built in Nepal.
            <br />
            <span className="text-gray-400">For Nepal.</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We make software that helps recreation centers run smarter, faster,
            and more profitably.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 text-center">
            Our story
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-8">
            Why we built {SITE.name}
          </h2>

          <div className="prose prose-lg max-w-none text-gray-700 space-y-6 leading-relaxed">
            <p>
              In Nepal, most recreation centers — futsal courts, gyms, swimming
              pools — still run on paper diaries, WhatsApp chats, and Excel
              sheets. Bookings get double-booked. Payments get forgotten.
              Members get frustrated.
            </p>

            <p>
              Foreign software like Mindbody or ClassPass costs thousands of
              dollars a month and ignores the way Nepal actually pays — through
              Khalti, eSewa, or cash. Local options either don&apos;t exist or
              are too basic.
            </p>

            <p>
              So we built {SITE.name}: a complete platform designed from the
              ground up for the Nepali market. Khalti and eSewa are first-class
              citizens. Bank transfers with proof upload are built in. Cash
              tracking is treated as a real workflow, not a footnote.
            </p>

            <p>
              We&apos;re not VC-backed. We&apos;re not trying to flip the
              company. We&apos;re building something that actually solves a
              problem we&apos;ve seen firsthand — and we want to keep building
              it for years to come.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
              How we work
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              What we believe
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="bg-white border border-gray-200 rounded-2xl p-7 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-gray-900 text-white rounded-xl flex items-center justify-center mb-5">
                  <v.icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {v.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200">
            <div className="flex flex-col sm:flex-row items-start gap-8">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 text-white flex items-center justify-center text-3xl font-bold flex-shrink-0">
                AD
              </div>

              {/* Content */}
              <div>
                <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                  Founder
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  {COMPANY.founder}
                </h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  &quot;I started {SITE.name} after watching my friends struggle
                  to run their futsal court with sticky notes and group chats.
                  There had to be a better way — so I built one.&quot;
                </p>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <a
                    href={`mailto:${COMPANY.email}`}
                    className="flex items-center gap-1.5 hover:text-gray-900"
                  >
                    <Mail size={14} />
                    {COMPANY.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact info */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Let&apos;s talk
          </h2>
          <p className="text-gray-600 mb-10">
            Questions? Partnerships? Just want to say hi?
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            <a
              href={`mailto:${COMPANY.email}`}
              className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-gray-300 transition-colors"
            >
              <Mail className="mx-auto text-gray-700 mb-3" size={24} />
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Email
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {COMPANY.email}
              </div>
            </a>

            <a
              href={`tel:${COMPANY.phone.replace(/\s/g, '')}`}
              className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-gray-300 transition-colors"
            >
              <Phone className="mx-auto text-gray-700 mb-3" size={24} />
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Phone
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {COMPANY.phone}
              </div>
            </a>

            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <MapPin className="mx-auto text-gray-700 mb-3" size={24} />
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Location
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {COMPANY.address}
              </div>
            </div>
          </div>

          <Link
            href="/contact"
            className="inline-block bg-gray-900 text-white px-8 py-3.5 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            Send us a message
          </Link>
        </div>
      </section>
    </>
  )
}
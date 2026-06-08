// marketing/components/marketing/CTA.tsx

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SITE } from '@/lib/constants'

export default function CTA() {
  return (
    <section className="bg-white py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="border-t border-neutral-200 pt-24">
          <div className="max-w-4xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">
              Get Started
            </span>

            <h2 className="mt-6 text-5xl font-bold tracking-tight text-black sm:text-6xl lg:text-7xl">
              Run your recreation
              <br />
              center like a modern
              <br />
              business.
            </h2>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-neutral-600">
              Manage bookings, memberships, payments, staff, and reporting
              from a single platform built specifically for recreation centers
              in Nepal.
            </p>

            <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href={`${SITE.appUrl}/auth/register`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-8 py-4 text-base font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
              >
                Start Free Trial
                <ArrowRight size={18} />
              </a>

              <Link
                href="/demo"
                className="inline-flex items-center gap-2 text-base font-semibold text-black transition-opacity hover:opacity-60"
              >
                Book a Demo
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-neutral-500">
              <span>✓ No credit card required</span>
              <span>✓ 14-day free trial</span>
              <span>✓ Setup assistance included</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
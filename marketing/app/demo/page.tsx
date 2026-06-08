// marketing/app/demo/page.tsx

import type { Metadata } from 'next'
import { CheckCircle2 } from 'lucide-react'
import DemoForm from '@/components/marketing/DemoForm'

export const metadata: Metadata = {
  title: 'Book a Demo — See RecCenterOS in action',
  description:
    'Schedule a personalized walkthrough of RecCenterOS. We will show you exactly how it works for your center.',
}

const BENEFITS = [
  'Personalized 30-minute walkthrough',
  'See features tailored to your facility type',
  'Get pricing options for your size',
  'No commitment — just see if it fits',
]

export default function DemoPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Demo
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-5 leading-tight">
            See it in action.
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            30-minute personalized walkthrough. We&apos;ll show you exactly how
            RecCenterOS works for your specific center.
          </p>
        </div>
      </section>

      {/* Form + Benefits */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                Request your demo
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Fill the form — we&apos;ll call you within 24 hours.
              </p>
              <DemoForm />
            </div>
          </div>

          {/* Benefits sidebar */}
          <div>
            <div className="bg-gray-900 text-white rounded-2xl p-7">
              <h3 className="text-lg font-bold mb-5">What you get</h3>
              <ul className="space-y-3 mb-7">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2
                      size={18}
                      className="text-green-400 flex-shrink-0 mt-0.5"
                    />
                    <span className="text-gray-100">{b}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-5 border-t border-white/10">
                <div className="text-xs text-gray-400 mb-1">
                  Or call directly
                </div>
                <a
                  href="tel:+9779849920994"
                  className="text-base font-semibold text-white hover:text-gray-300"
                >
                  +977 9849920994
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

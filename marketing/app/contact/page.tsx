// marketing/app/contact/page.tsx

import type { Metadata } from 'next'
import { Mail, Phone, MapPin, Clock } from 'lucide-react'
import { COMPANY } from '@/lib/constants'
import ContactForm from '@/components/marketing/ContactForm'

export const metadata: Metadata = {
  title: 'Contact — Get in touch',
  description:
    'Questions about RecCenterOS? Partnerships? Send us a message and we will respond within 24 hours.',
}

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Contact
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-5 leading-tight">
            Let&apos;s talk.
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Questions, partnerships, or just want to say hi — we usually
            respond within 24 hours.
          </p>
        </div>
      </section>

      {/* Form + Info */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                Send us a message
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Fill the form and we&apos;ll get back to you shortly.
              </p>
              <ContactForm />
            </div>
          </div>

          {/* Info sidebar */}
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <Mail className="text-gray-700 mb-3" size={22} />
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Email
              </div>
              <a
                href={`mailto:${COMPANY.email}`}
                className="text-sm text-gray-900 font-medium hover:underline"
              >
                {COMPANY.email}
              </a>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <Phone className="text-gray-700 mb-3" size={22} />
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Phone
              </div>
              <a
                href={`tel:${COMPANY.phone.replace(/\s/g, '')}`}
                className="text-sm text-gray-900 font-medium hover:underline"
              >
                {COMPANY.phone}
              </a>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <MapPin className="text-gray-700 mb-3" size={22} />
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Address
              </div>
              <div className="text-sm text-gray-900 font-medium">
                {COMPANY.address}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <Clock className="text-gray-700 mb-3" size={22} />
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Response time
              </div>
              <div className="text-sm text-gray-900 font-medium">
                Within 24 hours
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
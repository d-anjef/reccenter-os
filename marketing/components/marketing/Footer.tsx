// marketing/components/marketing/Footer.tsx

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SITE, COMPANY, FOOTER_LINKS } from '@/lib/constants'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-neutral-200">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Hero Footer */}
        <div className="py-24 lg:py-32">
          <div className="max-w-4xl">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">
              RecCenterOS
            </span>

            <h2 className="mt-6 text-5xl font-bold tracking-tight text-black sm:text-6xl lg:text-7xl">
              The operating system
              <br />
              for modern recreation
              <br />
              centers.
            </h2>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-neutral-600">
              Manage bookings, memberships, payments, staff and reporting
              from one centralized platform.
            </p>

            <a
              href={`${SITE.appUrl}/auth/register`}
              className="mt-10 inline-flex items-center gap-2 rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
            >
              Start Free Trial
              <ArrowRight size={16} />
            </a>
          </div>
        </div>

        {/* Links */}
        <div className="border-t border-neutral-200 py-16">
          <div className="grid gap-12 md:grid-cols-4">
            <div>
              <h3 className="text-sm font-semibold text-black mb-5">
                Product
              </h3>

              <ul className="space-y-4">
                {FOOTER_LINKS.product.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-neutral-600 hover:text-black transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-black mb-5">
                Company
              </h3>

              <ul className="space-y-4">
                {FOOTER_LINKS.company.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-neutral-600 hover:text-black transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-black mb-5">
                Legal
              </h3>

              <ul className="space-y-4">
                {FOOTER_LINKS.legal.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-neutral-600 hover:text-black transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-black mb-5">
                Contact
              </h3>

              <ul className="space-y-4 text-neutral-600">
                <li>{COMPANY.email}</li>
                <li>{COMPANY.phone}</li>
                <li>{COMPANY.address}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-neutral-200 py-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-neutral-500">
            © {new Date().getFullYear()} {COMPANY.legalName}. All rights
            reserved.
          </p>

          <p className="text-sm text-neutral-500">
            Built in Kathmandu, Nepal by {COMPANY.founder}
          </p>
        </div>
      </div>
    </footer>
  )
}
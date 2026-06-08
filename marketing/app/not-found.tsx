// marketing/app/not-found.tsx

import Link from 'next/link'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-20">
      <div className="text-center max-w-md mx-auto">
        {/* Big 404 */}
        <div className="text-8xl sm:text-9xl font-bold text-gray-200 mb-2 leading-none">
          404
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          Page not found
        </h1>

        {/* Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Try heading back home.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            <Home size={18} />
            Back to home
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 text-gray-700 border border-gray-300 px-6 py-3 rounded-lg font-semibold hover:border-gray-400 transition-colors"
          >
            <ArrowLeft size={18} />
            Contact us
          </Link>
        </div>

        {/* Helpful links */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">
            Popular pages
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <Link href="/features" className="text-gray-700 hover:text-gray-900 underline">
              Features
            </Link>
            <Link href="/pricing" className="text-gray-700 hover:text-gray-900 underline">
              Pricing
            </Link>
            <Link href="/about" className="text-gray-700 hover:text-gray-900 underline">
              About
            </Link>
            <Link href="/demo" className="text-gray-700 hover:text-gray-900 underline">
              Book a Demo
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
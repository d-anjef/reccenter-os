// marketing/app/error.tsx

'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Home, RefreshCw, AlertTriangle } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log to console (later: send to Sentry/error tracking)
    console.error('App error:', error)
  }, [error])

  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-20">
      <div className="text-center max-w-md mx-auto">
        {/* Icon */}
        <div className="w-20 h-20 mx-auto bg-red-50 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="text-red-500" size={36} />
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          Something went wrong
        </h1>

        {/* Description */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          We hit an unexpected error. Don&apos;t worry — our team has been
          notified. You can try again or head back home.
        </p>

        {/* Error digest (only in production) */}
        {error.digest && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6 text-xs text-gray-500 font-mono">
            Error ID: {error.digest}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors"
          >
            <RefreshCw size={18} />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 text-gray-700 border border-gray-300 px-6 py-3 rounded-lg font-semibold hover:border-gray-400 transition-colors"
          >
            <Home size={18} />
            Back to home
          </Link>
        </div>

        {/* Contact link */}
        <p className="text-sm text-gray-500 mt-8">
          Still having issues?{' '}
          <Link
            href="/contact"
            className="text-gray-900 font-medium underline"
          >
            Contact support
          </Link>
        </p>
      </div>
    </section>
  )
}
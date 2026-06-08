// marketing/components/marketing/CookieBanner.tsx

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'

const COOKIE_KEY = 'rco_cookie_consent'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Show banner if user hasn't responded yet
    const consent = localStorage.getItem(COOKIE_KEY)
    if (!consent) {
      // Small delay to avoid flash on page load
      const timer = setTimeout(() => setVisible(true), 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem(
      COOKIE_KEY,
      JSON.stringify({ accepted: true, date: new Date().toISOString() })
    )
    setVisible(false)
    // TODO: Initialize analytics here when you add Plausible/GA
  }

  const handleDecline = () => {
    localStorage.setItem(
      COOKIE_KEY,
      JSON.stringify({ accepted: false, date: new Date().toISOString() })
    )
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6 animate-slide-up">
      <div className="max-w-5xl mx-auto bg-gray-900 text-white rounded-2xl shadow-2xl border border-gray-700">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-start gap-4">
          {/* Content */}
          <div className="flex-1">
            <div className="flex items-start gap-3 mb-2">
              <span className="text-2xl" aria-hidden>🍪</span>
              <div>
                <h3 className="font-bold text-base mb-1">
                  We use cookies
                </h3>
                <p className="text-sm text-gray-300 leading-relaxed">
                  We use essential cookies to make our site work, and optional
                  analytics cookies to understand how visitors use it.{' '}
                  <Link
                    href="/cookies"
                    className="underline hover:text-white"
                  >
                    Learn more
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 w-full sm:w-auto flex-shrink-0">
            <button
              onClick={handleDecline}
              className="flex-1 sm:flex-initial px-4 py-2 text-sm font-medium text-gray-300 hover:text-white border border-gray-600 hover:border-gray-500 rounded-lg transition-colors"
            >
              Decline
            </button>
            <button
              onClick={handleAccept}
              className="flex-1 sm:flex-initial px-5 py-2 text-sm font-semibold bg-white text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Accept All
            </button>
            <button
              onClick={handleDecline}
              className="p-2 text-gray-400 hover:text-white sm:hidden"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
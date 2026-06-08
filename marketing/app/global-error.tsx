// marketing/app/global-error.tsx

'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global error:', error)
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: '60px 20px',
          minHeight: '100vh',
          background: '#ffffff',
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ maxWidth: 480, textAlign: 'center' }}>
          <div
            style={{
              width: 80,
              height: 80,
              margin: '0 auto 24px',
              borderRadius: '50%',
              background: '#fee2e2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 36,
            }}
          >
            ⚠️
          </div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: '#1a1a2e',
              margin: '0 0 12px',
            }}
          >
            Critical Error
          </h1>
          <p
            style={{
              color: '#666',
              fontSize: 16,
              lineHeight: 1.6,
              margin: '0 0 32px',
            }}
          >
            We&apos;re experiencing a critical issue. Please try refreshing the
            page or come back in a few minutes.
          </p>
          {error.digest && (
            <div
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                padding: 12,
                marginBottom: 24,
                fontSize: 12,
                color: '#6b7280',
                fontFamily: 'monospace',
              }}
            >
              Error ID: {error.digest}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              gap: 12,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              onClick={reset}
              style={{
                background: '#1a1a2e',
                color: '#fff',
                border: 'none',
                padding: '12px 24px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                color: '#1a1a2e',
                background: '#fff',
                border: '1px solid #d1d5db',
                padding: '12px 24px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Go home
            </a>
          </div>
        </div>
      </body>
    </html>
  )
}
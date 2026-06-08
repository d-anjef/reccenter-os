// marketing/components/marketing/LegalPage.tsx

import Link from 'next/link'

interface LegalPageProps {
  title: string
  lastUpdated: string
  children: React.ReactNode
}

export default function LegalPage({
  title,
  lastUpdated,
  children,
}: LegalPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-900">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-700">{title}</span>
      </nav>

      {/* Header */}
      <div className="mb-10 pb-8 border-b border-gray-200">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">{title}</h1>
        <p className="text-sm text-gray-500">Last updated: {lastUpdated}</p>
      </div>

      {/* Content */}
      <article className="legal-content text-gray-700 leading-relaxed">
        {children}
      </article>

      {/* Footer note */}
      <div className="mt-16 pt-8 border-t border-gray-200 text-sm text-gray-600">
        <p>
          Questions? Email us at{' '}
          <a
            href="mailto:hello@reccenteros.com"
            className="text-gray-900 font-medium underline"
          >
            hello@reccenteros.com
          </a>
        </p>
      </div>
    </div>
  )
}
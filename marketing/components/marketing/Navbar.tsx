// marketing/components/marketing/Navbar.tsx

'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import { SITE, NAV_LINKS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all',
        scrolled
          ? 'bg-white/95 backdrop-blur border-b border-gray-200'
          : 'bg-white border-b border-transparent'
      )}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-gray-900 text-white flex items-center justify-center font-bold text-lg group-hover:bg-gray-800 transition-colors">
            R
          </div>
          <span className="font-bold text-lg text-gray-900">{SITE.name}</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={`${SITE.appUrl}/auth/login`}
            className="text-sm font-medium text-gray-700 hover:text-gray-900 px-4 py-2 transition-colors"
          >
            Login
          </a>
          <a
            href={`${SITE.appUrl}/auth/register`}
            className="text-sm font-semibold bg-gray-900 text-white px-5 py-2.5 rounded-lg hover:bg-gray-800 transition-colors"
          >
            Start Free Trial
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 mt-4 border-t border-gray-100 space-y-2">
              <a
                href={`${SITE.appUrl}/auth/login`}
                className="block py-2.5 text-sm font-medium text-gray-700"
              >
                Login
              </a>
              <a
                href={`${SITE.appUrl}/auth/register`}
                className="block text-center bg-gray-900 text-white px-5 py-3 rounded-lg font-semibold text-sm"
              >
                Start Free Trial
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
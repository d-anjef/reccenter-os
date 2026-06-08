// marketing/components/marketing/DemoForm.tsx

'use client'

import { useState } from 'react'
import { Loader2, CheckCircle2 } from 'lucide-react'
import {
  SITE,
  FACILITIES_OPTIONS,
  CENTER_SIZE_OPTIONS,
  TIMELINE_OPTIONS,
} from '@/lib/constants'

interface FormData {
  name: string
  email: string
  phone: string
  centerName: string
  facilities: string[]
  centerSize: string
  timeline: string
  notes: string
}

const INITIAL: FormData = {
  name: '',
  email: '',
  phone: '',
  centerName: '',
  facilities: [],
  centerSize: '',
  timeline: '',
  notes: '',
}

export default function DemoForm() {
  const [data, setData] = useState<FormData>(INITIAL)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setData({ ...data, [e.target.name]: e.target.value })
  }

  const toggleFacility = (value: string) => {
    setData((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(value)
        ? prev.facilities.filter((f) => f !== value)
        : [...prev.facilities, value],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!data.name || !data.email || !data.phone || !data.centerName) {
      setError('Please fill all required fields.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${SITE.apiUrl}/demo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Failed to submit request')
      }

      setSuccess(true)
      setData(INITIAL)
    } catch (err: any) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-10">
        <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="text-green-600" size={32} />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Demo requested! 🎉
        </h3>
        <p className="text-gray-600 mb-2">
          We&apos;ll call you within <strong>24 hours</strong> to schedule.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          A confirmation email is on its way.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="text-sm font-medium text-gray-700 hover:text-gray-900 underline"
        >
          Submit another request
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Your Name *"
          name="name"
          value={data.name}
          onChange={handleChange}
          placeholder="Your full name"
        />
        <Field
          label="Email *"
          name="email"
          type="email"
          value={data.email}
          onChange={handleChange}
          placeholder="you@example.com"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Phone *"
          name="phone"
          type="tel"
          value={data.phone}
          onChange={handleChange}
          placeholder="+977 98XXXXXXXX"
        />
        <Field
          label="Center Name *"
          name="centerName"
          value={data.centerName}
          onChange={handleChange}
          placeholder="e.g. Taukhel Futsal"
        />
      </div>

      {/* Facilities */}
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Which facilities do you have?
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {FACILITIES_OPTIONS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => toggleFacility(f.value)}
              className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                data.facilities.includes(f.value)
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Center Size"
          name="centerSize"
          value={data.centerSize}
          onChange={handleChange}
          options={CENTER_SIZE_OPTIONS}
        />
        <Select
          label="Timeline"
          name="timeline"
          value={data.timeline}
          onChange={handleChange}
          options={TIMELINE_OPTIONS}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-1.5">
          Anything else we should know?
        </label>
        <textarea
          name="notes"
          value={data.notes}
          onChange={handleChange}
          placeholder="Tell us about your goals, challenges, or questions..."
          rows={3}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 resize-vertical"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={18} />
            Submitting...
          </>
        ) : (
          'Request Demo'
        )}
      </button>

      <p className="text-xs text-gray-500 text-center">
        We&apos;ll call you within 24 hours. By submitting, you agree to our{' '}
        <a href="/privacy" className="underline hover:text-gray-700">
          privacy policy
        </a>
        .
      </p>
    </form>
  )
}

// Reusable field components
function Field({
  label,
  ...props
}: {
  label: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-900 mb-1.5">
        {label}
      </label>
      <input
        {...props}
        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900"
      />
    </div>
  )
}

function Select({
  label,
  options,
  ...props
}: {
  label: string
  options: { value: string; label: string }[]
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-900 mb-1.5">
        {label}
      </label>
      <select
        {...props}
        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 bg-white"
      >
        <option value="">Select...</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
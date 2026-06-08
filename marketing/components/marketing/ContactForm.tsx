// marketing/components/marketing/ContactForm.tsx

'use client'

import { useState } from 'react'
import { Loader2, CheckCircle2 } from 'lucide-react'
import { SITE } from '@/lib/constants'

interface FormData {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

const INITIAL: FormData = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
}

export default function ContactForm() {
  const [data, setData] = useState<FormData>(INITIAL)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setData({ ...data, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!data.name || !data.email || !data.message) {
      setError('Please fill all required fields.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${SITE.apiUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Failed to send message')
      }

      setSuccess(true)
      setData(INITIAL)
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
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
          Message sent! 🎉
        </h3>
        <p className="text-gray-600 mb-6">
          Thanks for reaching out. We&apos;ll get back to you within 24 hours.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="text-sm font-medium text-gray-700 hover:text-gray-900 underline"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Name *"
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
          label="Phone"
          name="phone"
          type="tel"
          value={data.phone}
          onChange={handleChange}
          placeholder="+977 98XXXXXXXX"
        />
        <Field
          label="Subject"
          name="subject"
          value={data.subject}
          onChange={handleChange}
          placeholder="What is this about?"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-1.5">
          Message *
        </label>
        <textarea
          name="message"
          value={data.message}
          onChange={handleChange}
          placeholder="Tell us what is on your mind..."
          rows={5}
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
            Sending...
          </>
        ) : (
          'Send Message'
        )}
      </button>

      <p className="text-xs text-gray-500 text-center mt-3">
        By submitting, you agree to our{' '}
        <a href="/privacy" className="underline hover:text-gray-700">
          privacy policy
        </a>
        .
      </p>
    </form>
  )
}

// Reusable field component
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
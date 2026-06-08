// marketing/lib/constants.ts

export const SITE = {
  name: 'RecCenterOS',
  tagline: 'The all-in-one platform for recreation centers',
  description:
    'Manage bookings, payments, members, and staff for your futsal, gym, swimming, or recreation center — all from one platform.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
}

export const COMPANY = {
  legalName: 'RecCenterOS',
  founder: 'Anjef Dangol',
  address: 'Kathmandu, Nepal',
  phone: '+977 9849920994',
  email: 'hello@reccenteros.com',
  supportEmail: 'support@reccenteros.com',
  salesEmail: 'sales@reccenteros.com',
}

export const NAV_LINKS = [
  { label: 'Features', href: '/features' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export const FOOTER_LINKS = {
  product: [
    { label: 'Features', href: '/features' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Book a Demo', href: '/demo' },
  ],
  company: [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  legal: [
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Refund Policy', href: '/refund-policy' },
    { label: 'Cookie Policy', href: '/cookies' },
  ],
}

export const PLANS = [
  {
    id: 'trial',
    name: 'Trial',
    price: 0,
    priceLabel: 'Free',
    duration: '14 days',
    description: 'Try everything risk-free',
    features: [
      '2 facilities',
      '3 staff accounts',
      'All booking features',
      'Email support',
    ],
    cta: 'Start Free Trial',
    highlighted: false,
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 3000,
    priceLabel: 'NPR 3,000',
    duration: 'per month',
    description: 'Perfect for single-facility centers',
    features: [
      '3 facilities',
      '5 staff accounts',
      'All booking features',
      'Payment integrations',
      'Email support',
    ],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 7000,
    priceLabel: 'NPR 7,000',
    duration: 'per month',
    description: 'For growing multi-facility centers',
    features: [
      '10 facilities',
      '15 staff accounts',
      'Advanced analytics',
      'Custom domain',
      'Priority support',
      'All Starter features',
    ],
    cta: 'Get Started',
    highlighted: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 15000,
    priceLabel: 'NPR 15,000',
    duration: 'per month',
    description: 'For large chains and franchises',
    features: [
      'Unlimited facilities',
      'Unlimited staff',
      'Dedicated support',
      'Custom integrations',
      'All Pro features',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
]

export const FEATURES = [
  {
    icon: '📅',
    title: 'Smart Bookings',
    description:
      'Real-time slot management for futsal, swimming, gym, and more. Recurring bookings, group rates, automatic conflict detection.',
  },
  {
    icon: '💳',
    title: 'Built-in Payments',
    description:
      'Accept payments via Khalti, eSewa, bank transfer, or cash. Auto-generated invoices and PDF receipts.',
  },
  {
    icon: '👥',
    title: 'Member Management',
    description:
      'Approve members, track attendance with QR codes, manage memberships, send notifications automatically.',
  },
  {
    icon: '📊',
    title: 'Real-Time Analytics',
    description:
      'See revenue trends, facility utilization, top members, and growth metrics. Export reports anytime.',
  },
  {
    icon: '🎯',
    title: 'Events & Tournaments',
    description:
      'Schedule tournaments, block facilities, manage participants. Members see what is coming next.',
  },
  {
    icon: '🏆',
    title: 'Loyalty & Rewards',
    description:
      'Reward repeat customers with free games and discounts. Auto-apply benefits at checkout.',
  },
]

export const FAQS = [
  {
    q: 'How long does setup take?',
    a: 'Most centers are fully operational within 30 minutes. We auto-generate your subdomain, staff accounts, and configuration. You only need to add your facilities and pricing.',
  },
  {
    q: 'Can I use my own domain?',
    a: 'Yes — Pro and Enterprise plans support custom domains. Connect mygym.com instead of mygym.reccenteros.com.',
  },
  {
    q: 'What payment methods do you support?',
    a: 'Khalti, eSewa, bank transfer, and cash. All payments are tracked and invoiced automatically.',
  },
  {
    q: 'Is there a free trial?',
    a: 'Yes — every new center gets a 14-day free trial with full access to all features. No credit card required.',
  },
  {
    q: 'Can multiple staff use the system?',
    a: 'Absolutely. Each plan includes multiple staff accounts with role-based permissions (owner, staff, facility-specific staff).',
  },
  {
    q: 'How do I get support?',
    a: 'Email support on all plans. Pro and Enterprise plans include priority response within 4 hours during business hours.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Cancel anytime — no contracts, no penalties. Your data remains accessible for export.',
  },
  {
    q: 'Do you offer training?',
    a: 'Yes — we provide free onboarding for all paid plans. Pro and Enterprise plans include personalized training sessions.',
  },
]

// Form constants
export const FACILITIES_OPTIONS = [
  { value: 'futsal', label: 'Futsal' },
  { value: 'gym', label: 'Gym' },
  { value: 'swimming', label: 'Swimming Pool' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'zumba', label: 'Zumba' },
  { value: 'other', label: 'Other' },
]

export const CENTER_SIZE_OPTIONS = [
  { value: '1', label: '1 facility' },
  { value: '2-3', label: '2-3 facilities' },
  { value: '4-10', label: '4-10 facilities' },
  { value: '10+', label: 'More than 10' },
]

export const TIMELINE_OPTIONS = [
  { value: 'asap', label: 'As soon as possible' },
  { value: '1month', label: 'Within 1 month' },
  { value: '3months', label: 'Within 3 months' },
  { value: 'exploring', label: 'Just exploring' },
]
// marketing/app/page.tsx

import type { Metadata } from 'next'
import Hero from '@/components/marketing/Hero'
import Features from '@/components/marketing/Features'
import HowItWorks from '@/components/marketing/HowItWorks'
import PricingSection from '@/components/marketing/PricingSection'
import FAQ from '@/components/marketing/FAQ'
import StructuredData from '@/components/marketing/StructuredData'

export const metadata: Metadata = {
  title: 'RecCenterOS — The all-in-one platform for recreation centers',
  description:
    'Manage bookings, payments, members, and staff for your futsal, gym, swimming, or recreation center — all from one platform. Built in Nepal, for Nepal.',
  openGraph: {
    title: 'RecCenterOS — The all-in-one platform for recreation centers',
    description:
      'Manage bookings, payments, members, and staff — all from one platform.',
  },
}

export default function HomePage() {
  return (
    <>
       <StructuredData />
      <Hero />
      <Features />
      <HowItWorks />
      <PricingSection />
      <FAQ />
    </>
  )
}
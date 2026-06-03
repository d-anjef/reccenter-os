// client/src/features/tenant/pages/TenantLanding.jsx
// Public homepage shown at tenant root URL

import { useEffect } from 'react'
import HeroSection         from '../components/HeroSection'
import FacilitiesShowcase  from '../components/FacilitiesShowcase'
import PlansShowcase       from '../components/PlansShowcase'
import ContactSection      from '../components/ContactSection'
import { useTenant }       from '../../../context/TenantContext'

const TenantLanding = () => {
  const { tenant } = useTenant()

  // Set descriptive page title for SEO
  useEffect(() => {
    if (tenant?.name) {
      document.title = `${tenant.name} | Welcome`
    }
  }, [tenant])

  return (
    <>
      <HeroSection />
      <FacilitiesShowcase />
      <PlansShowcase />
      <ContactSection />
    </>
  )
}

export default TenantLanding
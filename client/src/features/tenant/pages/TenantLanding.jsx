// client/src/features/tenant/pages/TenantLanding.jsx
// Renders sections dynamically based on landingPage.sectionOrder and visibleSections

import { useEffect } from 'react'
import { useTenant }       from '../../../context/TenantContext'
import HeroSection         from '../components/HeroSection'
import FacilitiesShowcase  from '../components/FacilitiesShowcase'
import PlansShowcase       from '../components/PlansShowcase'
import AboutSection        from '../components/AboutSection'
import GallerySection      from '../components/GallerySection'
import TestimonialsSection from '../components/TestimonialsSection'
import FAQSection          from '../components/FAQSection'
import ContactSection      from '../components/ContactSection'

const DEFAULT_SECTION_ORDER = [
  'hero',
  'facilities',
  'about',
  'plans',
  'gallery',
  'testimonials',
  'faq',
  'contact',
]

const SECTION_MAP = {
  hero        : { component: HeroSection,         alwaysShow: true                       },
  facilities  : { component: FacilitiesShowcase,  visibilityKey: 'facilities'   },
  plans       : { component: PlansShowcase,       visibilityKey: 'plans'        },
  about       : { component: AboutSection,        visibilityKey: 'about'        },
  gallery     : { component: GallerySection,      visibilityKey: 'gallery'      },
  testimonials: { component: TestimonialsSection, visibilityKey: 'testimonials' },
  faq         : { component: FAQSection,          visibilityKey: 'faqs'         },
  contact     : { component: ContactSection,      visibilityKey: 'contact'      },
}

const TenantLanding = () => {
  const { tenant } = useTenant()

  useEffect(() => {
    if (tenant?.name) {
      document.title = `${tenant.name} | Welcome`
    }
  }, [tenant])

  const landingPage   = tenant?.landingPage ?? {}
  const sectionOrder  = landingPage.sectionOrder?.length
    ? landingPage.sectionOrder
    : DEFAULT_SECTION_ORDER
  const visibility    = landingPage.visibleSections ?? {}

  // Default visibility: required sections on, optional sections off until configured
  const defaultVisibility = {
    facilities  : true,
    plans       : true,
    about       : false,
    gallery     : false,
    testimonials: false,
    faqs        : false,
    contact     : true,
  }

  const isVisible = (section) => {
    const config = SECTION_MAP[section]
    if (!config) return false
    if (config.alwaysShow) return true
    const key = config.visibilityKey
    return visibility[key] ?? defaultVisibility[key] ?? false
  }

  return (
    <>
      {sectionOrder.map((sectionName) => {
        const config = SECTION_MAP[sectionName]
        if (!config || !isVisible(sectionName)) return null
        const Section = config.component
        return <Section key={sectionName} />
      })}
    </>
  )
}

export default TenantLanding
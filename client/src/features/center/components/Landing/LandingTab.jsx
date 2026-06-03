// client/src/features/center/components/landing/LandingTab.jsx
// Master container for the Landing Page tab inside Center Settings

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import LandingEditorLayout from './LandingEditorLayout'
import HeroEditor          from './HeroEditor'
import SectionsEditor      from './SectionsEditor'
import LabelsEditor        from './LabelsEditor'
import AboutEditor         from './AboutEditor'
import GalleryEditor       from './GalleryEditor'
import TestimonialsEditor  from './TestimonialsEditor'
import FAQsEditor          from './FAQsEditor'
import { getCurrentCenterApi } from '../../services/landingPage.api'

const LandingTab = () => {
  const [activeTab, setActiveTab] = useState('hero')
  const [landing,   setLanding]   = useState(null)
  const [loading,   setLoading]   = useState(true)

  const loadCenter = async () => {
    try {
      setLoading(true)
      const response = await getCurrentCenterApi()
      const center   = response.data?.data
      setLanding(center?.landingPage ?? {})
    } catch (err) {
      toast.error('Failed to load landing page data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCenter()
  }, [])

  if (loading) {
    return (
      <div className="le-loading">Loading landing page editor...</div>
    )
  }

  const renderEditor = () => {
    switch (activeTab) {
      case 'hero':
        return <HeroEditor         initialData={landing?.hero}         onSaved={loadCenter} />
      case 'sections':
        return <SectionsEditor
                  initialVisibility={landing?.visibleSections}
                  initialOrder={landing?.sectionOrder}
                  onSaved={loadCenter} />
      case 'about':
        return <AboutEditor        initialData={landing?.about}        onSaved={loadCenter} />
      case 'gallery':
        return <GalleryEditor      initialData={landing?.gallery}      onSaved={loadCenter} />
      case 'testimonials':
        return <TestimonialsEditor initialData={landing?.testimonials} onSaved={loadCenter} />
      case 'faqs':
        return <FAQsEditor         initialData={landing?.faqs}         onSaved={loadCenter} />
      case 'labels':
        return <LabelsEditor       initialData={landing?.sectionLabels} onSaved={loadCenter} />
      default:
        return null
    }
  }

  return (
    <LandingEditorLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      landingPage={landing}
      onRefresh={loadCenter}
    >
      {renderEditor()}
    </LandingEditorLayout>
  )
}

export default LandingTab
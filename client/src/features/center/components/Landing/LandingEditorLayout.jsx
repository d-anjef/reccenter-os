// client/src/features/center/components/landing/LandingEditorLayout.jsx
// Shared layout for all landing page editor sub-tabs

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { getCurrentCenterApi } from '../../services/landingPage.api'
import './landing-editor.styles.css'

const SUB_TABS = [
  { id: 'hero',         label: 'Hero',         icon: 'H' },
  { id: 'sections',     label: 'Sections',     icon: 'S' },
  { id: 'about',        label: 'About',        icon: 'A' },
  { id: 'gallery',      label: 'Gallery',      icon: 'G' },
  { id: 'testimonials', label: 'Testimonials', icon: 'T' },
  { id: 'faqs',         label: 'FAQs',         icon: 'F' },
  { id: 'labels',       label: 'Labels',       icon: 'L' },
]

const LandingEditorLayout = ({ children, activeTab, onTabChange, landingPage, onRefresh }) => {

  const handlePreview = () => {
    const slug = JSON.parse(localStorage.getItem('user') ?? '{}').centerSlug
    const url = slug
      ? `${window.location.origin}/?tenant=${slug}`
      : `${window.location.origin}/`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="le-shell">

      {/* Header */}
      <div className="le-header">
        <div>
          <h2 className="le-title">Landing Page</h2>
          <p className="le-subtitle">
            Customize what visitors see when they land on your center.
          </p>
        </div>
        <div className="le-header-actions">
          <button className="le-btn le-btn-ghost" onClick={onRefresh} title="Reload from server">
            Refresh
          </button>
          <button className="le-btn le-btn-secondary" onClick={handlePreview}>
            Open Preview
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="le-subnav">
        {SUB_TABS.map((tab) => (
          <button
            key={tab.id}
            className={'le-subnav-item' + (activeTab === tab.id ? ' is-active' : '')}
            onClick={() => onTabChange(tab.id)}
          >
            <span className="le-subnav-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="le-body">
        {children}
      </div>

    </div>
  )
}

export default LandingEditorLayout
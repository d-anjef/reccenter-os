// client/src/features/tenant/components/FAQSection.jsx
// Frequently asked questions with accordion

import { useState } from 'react'
import { useTenant } from '../../../context/TenantContext'

const ChevronIcon = ({ expanded }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{
      transform : expanded ? 'rotate(180deg)' : 'rotate(0)',
      transition: 'transform 200ms ease',
    }}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const FAQSection = () => {
  const { tenant }         = useTenant()
  const [openIndex, setOpen] = useState(0)
  const faqs               = tenant?.landingPage?.faqs

  if (!faqs?.enabled || !faqs.items?.length) return null

  return (
    <section className="tp-section tp-section-alt">
      <div className="tp-container tp-container-narrow">

        <div className="section-header">
          <p className="tp-eyebrow">Questions</p>
          <h2 className="tp-h2">Frequently asked</h2>
        </div>

        <div className="faq-list">
          {faqs.items.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={i}
                className={'faq-item' + (isOpen ? ' is-open' : '')}
              >
                <button
                  className="faq-question"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>
                  <ChevronIcon expanded={isOpen} />
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    <p className="tp-text">{item.answer}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default FAQSection
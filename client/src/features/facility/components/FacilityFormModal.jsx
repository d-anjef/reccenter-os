import { useState, useEffect } from 'react'
import { useForm }             from 'react-hook-form'
import { yupResolver }         from '@hookform/resolvers/yup'
import * as yup                from 'yup'
import toast                   from 'react-hot-toast'
import {
  createFacilityApi,
  updateFacilityApi,
} from '../services/facility.api'
import {
  FutsalIcon, GymIcon, SwimmingIcon, CardioIcon, ZumbaIcon,
  PlusIcon, CloseIcon, TrashIcon,
} from './FacilityIcons.jsx'

// ─── Config ───────────────────────────────────────────────────────────────────

const FACILITY_TYPES = [
  { value: 'futsal',   label: 'Futsal',   Icon: FutsalIcon   },
  { value: 'gym',      label: 'Gym',      Icon: GymIcon      },
  { value: 'swimming', label: 'Swimming', Icon: SwimmingIcon },
  { value: 'cardio',   label: 'Cardio',   Icon: CardioIcon   },
  { value: 'zumba',    label: 'Zumba',    Icon: ZumbaIcon    },
]

const schema = yup.object({
  name              : yup.string().min(2).max(100).required('Name is required'),
  type              : yup.string().required('Type is required'),
  capacity          : yup.number().typeError('Required').min(1).required('Capacity is required'),
  description       : yup.string().max(500).optional(),
  slotDurationMinutes: yup.number().min(15).max(480).nullable().transform((v) => v || null),
  advanceBookingDays : yup.number().min(0).max(60).nullable().transform((v) => v || null),
  cancellationHours  : yup.number().min(0).max(72).nullable().transform((v) => v || null),
  dayPassPrice       : yup.number().min(0).nullable().transform((v) => v || null),
})

// ─── Component ────────────────────────────────────────────────────────────────

const FacilityFormModal = ({ facility, onClose, onSaved }) => {
  const isEdit = !!facility

  const [isLoading,    setIsLoading]    = useState(false)
  const [pricingTiers, setPricingTiers] = useState(facility?.pricingTiers   ?? [])
  const [ticketPricing,setTicketPricing]= useState(facility?.ticketPricing  ?? [])

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name              : facility?.name               ?? '',
      type              : facility?.type               ?? 'futsal',
      capacity          : facility?.capacity           ?? 10,
      description       : facility?.description        ?? '',
      slotDurationMinutes: facility?.slotDurationMinutes ?? 60,
      advanceBookingDays : facility?.advanceBookingDays  ?? 7,
      cancellationHours  : facility?.cancellationHours   ?? 2,
      dayPassPrice       : facility?.dayPassPrice        ?? '',
    },
  })

  const selectedType = watch('type')
  const isSlotType   = ['futsal', 'cardio'].includes(selectedType)
  const isDayPass    = ['gym', 'cardio'].includes(selectedType)
  const isSwimming   = selectedType === 'swimming'

  // Close on ESC
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  // ─── Tier Helpers ──────────────────────────────────────────────

  const addPricingTier = () =>
    setPricingTiers([...pricingTiers, { label: '', from: '06:00', to: '17:00', price: '' }])

  const updateTier = (i, field, value) => {
    const copy = [...pricingTiers]
    copy[i][field] = value
    setPricingTiers(copy)
  }

  const removeTier = (i) =>
    setPricingTiers(pricingTiers.filter((_, idx) => idx !== i))

  const addTicket = () =>
    setTicketPricing([...ticketPricing, { category: 'adult', price: '' }])

  const updateTicket = (i, field, value) => {
    const copy = [...ticketPricing]
    copy[i][field] = value
    setTicketPricing(copy)
  }

  const removeTicket = (i) =>
    setTicketPricing(ticketPricing.filter((_, idx) => idx !== i))

  // ─── Submit ────────────────────────────────────────────────────

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      const payload = { ...data }

      if (isSlotType && pricingTiers.length > 0) {
        payload.pricingTiers = pricingTiers
      }
      if (isSwimming && ticketPricing.length > 0) {
        payload.ticketPricing = ticketPricing
      }
      if (!isDayPass) {
        delete payload.dayPassPrice
      }

      if (isEdit) {
        await updateFacilityApi(facility._id, payload)
        toast.success('Facility updated')
      } else {
        await createFacilityApi(payload)
        toast.success('Facility created')
      }

      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to save')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      className="f-modal-overlay"
      onClick={onClose}
    >
      <div
        className="f-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle (mobile) */}
        <div className="f-modal-handle" />

        {/* ── Header ── */}
        <div className="f-modal-header">
          <div className="f-modal-title-group">
            <span className="f-modal-title">
              {isEdit ? `Edit — ${facility.name}` : 'Add Facility'}
            </span>
            <span className="f-modal-subtitle">
              {isEdit
                ? 'Update facility details and pricing'
                : 'Configure a new facility for your center'
              }
            </span>
          </div>
          <button className="f-modal-close" onClick={onClose} type="button">
            <CloseIcon />
          </button>
        </div>

        {/* ── Body ── */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'contents' }}>
          <div className="f-modal-body">

            {/* ── Section: Type (create only) ── */}
            {!isEdit && (
              <div className="f-form-section">
                <span className="f-section-label">Facility Type</span>
                <div className="f-type-grid">
                  {FACILITY_TYPES.map(({ value, label, Icon }) => (
                    <label key={value} className="f-type-option">
                      <input type="radio" value={value} {...register('type')} />
                      <div className="f-type-card">
                        <div className="f-type-icon">
                          <Icon />
                        </div>
                        <span className="f-type-label">{label}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* ── Section: Basic Info ── */}
            <div className="f-form-section">
              <span className="f-section-label">Basic Information</span>

              <div className="f-field-row">
                <div className="f-field">
                  <label className="f-label">
                    Name
                    {errors.name && (
                      <span className="f-error">{errors.name.message}</span>
                    )}
                  </label>
                  <input
                    {...register('name')}
                    className={`f-input${errors.name ? ' error' : ''}`}
                    placeholder="e.g. Court A"
                  />
                </div>

                <div className="f-field">
                  <label className="f-label">
                    Capacity
                    {errors.capacity && (
                      <span className="f-error">{errors.capacity.message}</span>
                    )}
                  </label>
                  <input
                    type="number"
                    {...register('capacity')}
                    className={`f-input${errors.capacity ? ' error' : ''}`}
                    placeholder="10"
                    min="1"
                  />
                </div>
              </div>

              <div className="f-field">
                <label className="f-label">
                  Description
                  <span style={{ fontWeight: 400, color: '#a3a3a3', fontSize: 11 }}>
                    Optional
                  </span>
                </label>
                <textarea
                  {...register('description')}
                  className="f-input f-textarea"
                  placeholder="Brief description of this facility"
                />
              </div>
            </div>

            {/* ── Section: Booking Rules (slot-based) ── */}
            {isSlotType && (
              <div className="f-form-section">
                <span className="f-section-label">Booking Rules</span>
                <div className="f-field-row-3">
                  <div className="f-field">
                    <label className="f-label">
                      Slot Duration
                      <span className="f-label-hint">min</span>
                    </label>
                    <input
                      type="number"
                      {...register('slotDurationMinutes')}
                      className="f-input"
                      placeholder="60"
                    />
                  </div>
                  <div className="f-field">
                    <label className="f-label">
                      Advance Booking
                      <span className="f-label-hint">days</span>
                    </label>
                    <input
                      type="number"
                      {...register('advanceBookingDays')}
                      className="f-input"
                      placeholder="7"
                    />
                  </div>
                  <div className="f-field">
                    <label className="f-label">
                      Cancellation
                      <span className="f-label-hint">hours before</span>
                    </label>
                    <input
                      type="number"
                      {...register('cancellationHours')}
                      className="f-input"
                      placeholder="2"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── Section: Pricing Tiers ── */}
            {isSlotType && (
              <div className="f-form-section">
                <span className="f-section-label">Pricing Tiers</span>

                {pricingTiers.length === 0 ? (
                  <p style={{ fontSize: 12, color: '#a3a3a3', margin: 0 }}>
                    No tiers added — a flat rate applies.
                  </p>
                ) : (
                  <div className="f-tier-list">
                    {pricingTiers.map((tier, i) => (
                      <div key={i} className="f-tier-row">
                        <input
                          className="f-input"
                          placeholder="Label (e.g. Peak)"
                          value={tier.label}
                          onChange={(e) => updateTier(i, 'label', e.target.value)}
                          style={{ height: 34 }}
                        />
                        <input
                          className="f-input"
                          type="time"
                          value={tier.from}
                          onChange={(e) => updateTier(i, 'from', e.target.value)}
                          style={{ height: 34 }}
                        />
                        <input
                          className="f-input"
                          type="time"
                          value={tier.to}
                          onChange={(e) => updateTier(i, 'to', e.target.value)}
                          style={{ height: 34 }}
                        />
                        <input
                          className="f-input"
                          type="number"
                          placeholder="Rs."
                          value={tier.price}
                          onChange={(e) => updateTier(i, 'price', Number(e.target.value))}
                          style={{ height: 34 }}
                        />
                        <button
                          type="button"
                          className="f-tier-remove"
                          onClick={() => removeTier(i)}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="f-tier-add-btn"
                  onClick={addPricingTier}
                  style={{ marginTop: pricingTiers.length ? 8 : 0 }}
                >
                  <PlusIcon />
                  Add Pricing Tier
                </button>
              </div>
            )}

            {/* ── Section: Day Pass ── */}
            {isDayPass && (
              <div className="f-form-section">
                <span className="f-section-label">Day Pass Pricing</span>
                <div className="f-field" style={{ maxWidth: 220 }}>
                  <label className="f-label">
                    Day Pass Price
                    <span className="f-label-hint">Rs. per day</span>
                  </label>
                  <input
                    type="number"
                    {...register('dayPassPrice')}
                    className="f-input"
                    placeholder="300"
                  />
                </div>
              </div>
            )}

            {/* ── Section: Ticket Pricing (swimming) ── */}
            {isSwimming && (
              <div className="f-form-section">
                <span className="f-section-label">Ticket Pricing</span>

                {ticketPricing.length > 0 && (
                  <div className="f-tier-list">
                    {ticketPricing.map((ticket, i) => (
                      <div key={i} className="f-tier-row"
                        style={{ gridTemplateColumns: '1fr 100px 32px' }}>
                        <select
                          className="f-input f-select"
                          value={ticket.category}
                          onChange={(e) => updateTicket(i, 'category', e.target.value)}
                          style={{ height: 34 }}
                        >
                          <option value="child">Child</option>
                          <option value="student">Student</option>
                          <option value="adult">Adult</option>
                        </select>
                        <input
                          className="f-input"
                          type="number"
                          placeholder="Rs."
                          value={ticket.price}
                          onChange={(e) => updateTicket(i, 'price', Number(e.target.value))}
                          style={{ height: 34 }}
                        />
                        <button
                          type="button"
                          className="f-tier-remove"
                          onClick={() => removeTicket(i)}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="f-tier-add-btn"
                  onClick={addTicket}
                  style={{ marginTop: ticketPricing.length ? 8 : 0 }}
                >
                  <PlusIcon />
                  Add Ticket Category
                </button>
              </div>
            )}

          </div>

          {/* ── Footer ── */}
          <div className="f-modal-footer">
            <button
              type="button"
              className="f-btn f-btn-ghost"
              onClick={onClose}
              style={{ height: 38, padding: '0 16px' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="f-btn f-btn-primary"
              disabled={isLoading}
              style={{ height: 38, padding: '0 20px', minWidth: 120 }}
            >
              {isLoading
                ? 'Saving...'
                : isEdit ? 'Update Facility' : 'Create Facility'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FacilityFormModal
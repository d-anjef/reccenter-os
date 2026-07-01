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
  { value: 'futsal',   label: 'Court',    Icon: FutsalIcon   },
  { value: 'gym',      label: 'Gym',      Icon: GymIcon      },
  { value: 'swimming', label: 'Swimming', Icon: SwimmingIcon },
  { value: 'cardio',   label: 'Cardio',   Icon: CardioIcon   },
  { value: 'zumba',    label: 'Zumba',    Icon: ZumbaIcon    },
]

const schema = yup.object({
  name              : yup.string().min(2).max(100).required('Name is required'),
  type              : yup.string().required('Type is required'),
  capacity          : yup.number()
                        .typeError('Required')
                        .when('type', {
                          is  : (t) => t === 'futsal',
                          then: (s) => s.optional().nullable().transform((v) => v || 1),
                          otherwise: (s) => s.min(1).required('Capacity is required'),
                        }),
  description       : yup.string().max(500).optional(),
  slotDurationMinutes: yup.number().min(15).max(480).nullable().transform((v) => v || null),
  advanceBookingDays : yup.number().min(0).max(60).nullable().transform((v) => v || null),
  cancellationHours  : yup.number().min(0).max(72).nullable().transform((v) => v || null),
  dayPassPrice       : yup.number().min(0).nullable().transform((v) => v || null),
})

// ─── Component ────────────────────────────────────────────────────────────────

const FacilityFormModal = ({ facility, onClose, onSaved }) => {
  const isEdit = !!facility

  const [isLoading,     setIsLoading]     = useState(false)
  const [pricingTiers,  setPricingTiers]  = useState(facility?.pricingTiers  ?? [])
  const [ticketPricing, setTicketPricing] = useState(facility?.ticketPricing ?? [])

  const [sport,     setSport]     = useState(facility?.sport ?? '')
  const [timeTiers, setTimeTiers] = useState(facility?.timeTiers ?? [])
  const [sides,     setSides]     = useState(() => {
    if (!facility?.sides?.length) return []
    return facility.sides.map((s) => ({
      ...s,
      tierPrices: s.tierPrices ?? [],
    }))
  })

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
  const isCourt      = selectedType === 'futsal'
  const isSlotType   = ['futsal', 'cardio'].includes(selectedType)
  const isDayPass    = ['gym', 'cardio'].includes(selectedType)
  const isSwimming   = selectedType === 'swimming'

  // Close on ESC
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  // ─── Legacy Pricing Tier helpers (used by cardio only) ────────
  const addPricingTier = () =>
    setPricingTiers([...pricingTiers, { label: '', from: '06:00', to: '17:00', price: '' }])

  const updateTier = (i, field, value) => {
    const copy = [...pricingTiers]
    copy[i][field] = value
    setPricingTiers(copy)
  }

  const removeTier = (i) =>
    setPricingTiers(pricingTiers.filter((_, idx) => idx !== i))

  // ─── Ticket helpers (swimming only) ────────────────────────────
  const addTicket = () =>
    setTicketPricing([...ticketPricing, { category: 'adult', price: '' }])

  const updateTicket = (i, field, value) => {
    const copy = [...ticketPricing]
    copy[i][field] = value
    setTicketPricing(copy)
  }

  const removeTicket = (i) =>
    setTicketPricing(ticketPricing.filter((_, idx) => idx !== i))

  // ─── Time Tier helpers (courts only) ──────────────────────────
  const addTimeTier = () => {
    const newTier = { label: '', from: '06:00', to: '18:00' }
    setTimeTiers([...timeTiers, newTier])
    setSides(sides.map((s) => ({
      ...s,
      tierPrices: [...(s.tierPrices ?? []), { tierLabel: '', price: '' }],
    })))
  }

  const updateTimeTier = (i, field, value) => {
    const copy = [...timeTiers]
    const oldLabel = copy[i].label
    copy[i] = { ...copy[i], [field]: value }
    setTimeTiers(copy)

    if (field === 'label' && oldLabel !== value) {
      setSides(sides.map((s) => ({
        ...s,
        tierPrices: (s.tierPrices ?? []).map((tp, idx) =>
          idx === i ? { ...tp, tierLabel: value } : tp
        ),
      })))
    }
  }

  const removeTimeTier = (i) => {
    setTimeTiers(timeTiers.filter((_, idx) => idx !== i))
    setSides(sides.map((s) => ({
      ...s,
      tierPrices: (s.tierPrices ?? []).filter((_, idx) => idx !== i),
    })))
  }

  // ─── Side helpers (courts only) ────────────────────────────────
  const addSideRow = () => {
    const newSide = {
      label: '',
      tierPrices: timeTiers.map((t) => ({ tierLabel: t.label, price: '' })),
    }
    setSides([...sides, newSide])
  }

  const updateSideLabel = (i, value) => {
    const copy = [...sides]
    copy[i] = { ...copy[i], label: value }
    setSides(copy)
  }

  const updateSideTierPrice = (sideIdx, tierIdx, value) => {
    const copy = [...sides]
    const tierPrices = [...(copy[sideIdx].tierPrices ?? [])]
    tierPrices[tierIdx] = {
      tierLabel: timeTiers[tierIdx]?.label ?? '',
      price    : value,
    }
    copy[sideIdx] = { ...copy[sideIdx], tierPrices }
    setSides(copy)
  }

  const removeSideRow = (i) => {
    setSides(sides.filter((_, idx) => idx !== i))
  }

  // ─── Submit ────────────────────────────────────────────────────

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      const payload = { ...data }

      // Legacy pricing tiers (non-court slot types only, i.e. cardio)
      if (isSlotType && !isCourt && pricingTiers.length > 0) {
        payload.pricingTiers = pricingTiers
      }
      if (isSwimming && ticketPricing.length > 0) {
        payload.ticketPricing = ticketPricing
      }
      if (!isDayPass) {
        delete payload.dayPassPrice
      }

      // Sport (courts only)
      if (isCourt && sport.trim()) payload.sport = sport.trim()

      // Time tiers (courts only)
      if (isCourt && timeTiers.length > 0) {
        payload.timeTiers = timeTiers
          .filter((t) => t.label?.trim() && t.from && t.to)
          .map((t) => ({
            label: t.label.trim(),
            from : t.from,
            to   : t.to,
          }))
      }

      // Sides (courts only) — matrix pricing
      if (isCourt && sides.length > 0) {
        payload.sides = sides
          .filter((s) => s.label?.trim())
          .map((s) => ({
            label     : s.label.trim(),
            tierPrices: (s.tierPrices ?? [])
              .filter((tp) => tp.tierLabel && tp.price !== '' && tp.price !== null)
              .map((tp) => ({
                tierLabel: tp.tierLabel,
                price    : Number(tp.price),
              })),
          }))
      }

      // Court-specific hardcoded defaults
      if (isCourt) {
        payload.capacity            = 1
        payload.slotDurationMinutes = 60
        payload.advanceBookingDays  = 7
        payload.cancellationHours   = 2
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
    <div className="f-modal-overlay" onClick={onClose}>
      <div className="f-modal-sheet" onClick={(e) => e.stopPropagation()}>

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

              {isCourt ? (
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
              ) : (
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
                      placeholder="e.g. Main Pool"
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
              )}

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

            {/* ── Section: Sport (courts only) ── */}
            {isCourt && (
              <div className="f-form-section">
                <span className="f-section-label">Sport / Court Type</span>
                <div className="f-field">
                  <label className="f-label">
                    Sport
                    <span style={{ fontWeight: 400, color: '#a3a3a3', fontSize: 11 }}>
                      Optional · e.g., Futsal, Basketball, Pickleball
                    </span>
                  </label>
                  <input
                    type="text"
                    className="f-input"
                    value={sport}
                    onChange={(e) => setSport(e.target.value.slice(0, 50))}
                    placeholder="e.g. Futsal, Basketball, Pickleball"
                  />
                </div>
              </div>
            )}

            {/* ── Section: Time Tiers (courts only) ── */}
            {isCourt && (
              <div className="f-form-section">
                <span className="f-section-label">Time Tiers</span>
                <p style={{ fontSize: 12, color: '#a3a3a3', margin: '0 0 8px' }}>
                  Define time buckets (e.g. Day 6AM–6PM, Night 6PM–11PM). Prices per side are set below.
                </p>

                {timeTiers.length > 0 && (
                  <div className="f-tier-list">
                    {timeTiers.map((tier, i) => (
                      <div key={i} className="f-tier-row"
                        style={{ gridTemplateColumns: '1fr 110px 110px 32px' }}>
                        <input
                          className="f-input"
                          placeholder="Label (e.g. Day, Night)"
                          value={tier.label ?? ''}
                          onChange={(e) => updateTimeTier(i, 'label', e.target.value)}
                          style={{ height: 34 }}
                          maxLength={30}
                        />
                        <input
                          className="f-input"
                          type="time"
                          value={tier.from ?? ''}
                          onChange={(e) => updateTimeTier(i, 'from', e.target.value)}
                          style={{ height: 34 }}
                        />
                        <input
                          className="f-input"
                          type="time"
                          value={tier.to ?? ''}
                          onChange={(e) => updateTimeTier(i, 'to', e.target.value)}
                          style={{ height: 34 }}
                        />
                        <button
                          type="button"
                          className="f-tier-remove"
                          onClick={() => removeTimeTier(i)}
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
                  onClick={addTimeTier}
                  style={{ marginTop: timeTiers.length ? 8 : 0 }}
                >
                  <PlusIcon />
                  Add Time Tier
                </button>
              </div>
            )}

            {/* ── Section: Sides Matrix (courts only) ── */}
            {isCourt && (
              <div className="f-form-section">
                <span className="f-section-label">Sides / Configurations</span>
                <p style={{ fontSize: 12, color: '#a3a3a3', margin: '0 0 12px' }}>
                  Add court configs (e.g. 11A, 7A, 5A). Each side gets its own price per time tier.
                  Only one booking per court per slot regardless of side.
                </p>

                {timeTiers.length === 0 && sides.length === 0 && (
                  <div style={{
                    padding    : '12px 14px',
                    background : '#fafafa',
                    border     : '1px dashed #d4d4d4',
                    borderRadius: 8,
                    fontSize   : 12,
                    color      : '#737373',
                    marginBottom: 8,
                  }}>
                    Add at least one Time Tier above before adding sides.
                  </div>
                )}

                {sides.length > 0 && (
                  <div style={{ overflowX: 'auto', marginBottom: 8 }}>
                    <table style={{
                      width          : '100%',
                      borderCollapse : 'collapse',
                      fontSize       : 13,
                      minWidth       : timeTiers.length * 100 + 200,
                    }}>
                      <thead>
                        <tr>
                          <th style={{
                            textAlign  : 'left',
                            padding    : '8px 10px',
                            fontSize   : 11,
                            fontWeight : 700,
                            color      : '#737373',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            borderBottom: '1px solid #e5e5e5',
                            minWidth   : 140,
                          }}>Side</th>
                          {timeTiers.map((tier, i) => (
                            <th key={i} style={{
                              textAlign  : 'center',
                              padding    : '8px 10px',
                              fontSize   : 11,
                              fontWeight : 700,
                              color      : '#737373',
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                              borderBottom: '1px solid #e5e5e5',
                              minWidth   : 100,
                            }}>
                              {tier.label || `Tier ${i + 1}`}
                              <div style={{
                                fontSize  : 10,
                                fontWeight: 400,
                                color     : '#a3a3a3',
                                marginTop : 2,
                                textTransform: 'none',
                                letterSpacing: 0,
                              }}>
                                {tier.from}–{tier.to}
                              </div>
                            </th>
                          ))}
                          <th style={{ width: 32, borderBottom: '1px solid #e5e5e5' }} />
                        </tr>
                      </thead>
                      <tbody>
                        {sides.map((side, sideIdx) => (
                          <tr key={sideIdx}>
                            <td style={{ padding: '6px 10px 6px 0' }}>
                              <input
                                className="f-input"
                                placeholder="e.g. 7A Side"
                                value={side.label ?? ''}
                                onChange={(e) => updateSideLabel(sideIdx, e.target.value)}
                                style={{ height: 34 }}
                                maxLength={40}
                              />
                            </td>
                            {timeTiers.map((tier, tierIdx) => {
                              const cellValue = side.tierPrices?.[tierIdx]?.price ?? ''
                              return (
                                <td key={tierIdx} style={{ padding: '6px 8px' }}>
                                  <input
                                    className="f-input"
                                    type="number"
                                    placeholder="Rs."
                                    value={cellValue}
                                    onChange={(e) => updateSideTierPrice(sideIdx, tierIdx, e.target.value)}
                                    style={{ height: 34, textAlign: 'center' }}
                                    min="0"
                                  />
                                </td>
                              )
                            })}
                            <td style={{ padding: '6px 0 6px 8px' }}>
                              <button
                                type="button"
                                className="f-tier-remove"
                                onClick={() => removeSideRow(sideIdx)}
                              >
                                <TrashIcon />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <button
                  type="button"
                  className="f-tier-add-btn"
                  onClick={addSideRow}
                  disabled={timeTiers.length === 0}
                  style={{
                    marginTop: sides.length ? 8 : 0,
                    opacity  : timeTiers.length === 0 ? 0.5 : 1,
                    cursor   : timeTiers.length === 0 ? 'not-allowed' : 'pointer',
                  }}
                >
                  <PlusIcon />
                  Add Side
                </button>
              </div>
            )}

            {/* ── Section: Booking Rules (non-court slot types) ── */}
            {isSlotType && !isCourt && (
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

            {/* ── Section: Legacy Pricing Tiers (non-court slot types, e.g. cardio) ── */}
            {isSlotType && !isCourt && (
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
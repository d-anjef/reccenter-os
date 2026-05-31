import { useState, useEffect } from 'react'
import { useForm }             from 'react-hook-form'
import { yupResolver }         from '@hookform/resolvers/yup'
import * as yup                from 'yup'
import toast                   from 'react-hot-toast'
import {
  createFacilityApi,
  updateFacilityApi,
} from '../services/facility.api'

const FACILITY_TYPES = [
  { value: 'futsal',   icon: '⚽', label: 'Futsal'   },
  { value: 'gym',      icon: '🏋️', label: 'Gym'      },
  { value: 'swimming', icon: '🏊', label: 'Swimming' },
  { value: 'cardio',   icon: '🏃', label: 'Cardio'   },
  { value: 'zumba',    icon: '💃', label: 'Zumba'    },
]

const schema = yup.object({
  name              : yup.string().min(2).max(100).required('Name is required'),
  type              : yup.string().required('Type is required'),
  capacity          : yup.number().min(1).required('Capacity is required'),
  description       : yup.string().max(500),
  slotDurationMinutes: yup.number().min(15).max(480).nullable(),
  advanceBookingDays: yup.number().min(0).max(60).nullable(),
  cancellationHours : yup.number().min(0).max(72).nullable(),
  dayPassPrice      : yup.number().min(0).nullable(),
})

const FacilityFormModal = ({ facility, onClose, onSaved }) => {
  const isEdit = !!facility
  const [isLoading, setIsLoading]       = useState(false)
  const [pricingTiers, setPricingTiers] = useState(facility?.pricingTiers ?? [])
  const [ticketPricing, setTicketPricing] = useState(facility?.ticketPricing ?? [])

  const {
    register, handleSubmit, watch, formState: { errors }, reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name              : facility?.name              ?? '',
      type              : facility?.type              ?? 'futsal',
      capacity          : facility?.capacity          ?? 10,
      description       : facility?.description       ?? '',
      slotDurationMinutes: facility?.slotDurationMinutes ?? 60,
      advanceBookingDays: facility?.advanceBookingDays ?? 7,
      cancellationHours : facility?.cancellationHours ?? 2,
      dayPassPrice      : facility?.dayPassPrice      ?? null,
    },
  })

  const selectedType = watch('type')

  const isSlotType   = ['futsal', 'cardio'].includes(selectedType)
  const isDayPassType = ['gym', 'cardio'].includes(selectedType)
  const isSwimming   = selectedType === 'swimming'

  // ─── Pricing Tiers ──────────────────────────────────────────────
  const addPricingTier = () => {
    setPricingTiers([...pricingTiers, { label: '', from: '06:00', to: '17:00', price: 0 }])
  }

  const updateTier = (index, field, value) => {
    const updated = [...pricingTiers]
    updated[index][field] = value
    setPricingTiers(updated)
  }

  const removeTier = (index) => {
    setPricingTiers(pricingTiers.filter((_, i) => i !== index))
  }

  // ─── Ticket Pricing (swimming) ──────────────────────────────────
  const addTicketTier = () => {
    setTicketPricing([...ticketPricing, { category: 'adult', price: 0 }])
  }

  const updateTicket = (index, field, value) => {
    const updated = [...ticketPricing]
    updated[index][field] = value
    setTicketPricing(updated)
  }

  const removeTicket = (index) => {
    setTicketPricing(ticketPricing.filter((_, i) => i !== index))
  }

  // ─── Submit ─────────────────────────────────────────────────────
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
      if (!isDayPassType) {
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
      toast.error(err.response?.data?.message ?? 'Failed to save facility')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        <h3 className="modal-title">
          {isEdit ? 'Edit Facility' : 'Create Facility'}
        </h3>

        <form onSubmit={handleSubmit(onSubmit)}>

          {/* Type Selector */}
          {!isEdit && (
            <div className="auth-field">
              <label className="auth-label">Facility Type</label>
              <div className="facility-type-grid">
                {FACILITY_TYPES.map((ft) => (
                  <label key={ft.value} className="facility-type-option">
                    <input
                      type="radio"
                      value={ft.value}
                      {...register('type')}
                    />
                    <div className="facility-type-card">
                      <div className="facility-type-icon">{ft.icon}</div>
                      <div className="facility-type-label">{ft.label}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Basic Info */}
          <div className="auth-field-row">
            <div className="auth-field">
              <label className="auth-label">Name</label>
              <input
                {...register('name')}
                className={'auth-input' + (errors.name ? ' has-error' : '')}
                placeholder="Court A"
              />
              {errors.name && (
                <span className="auth-field-error">{errors.name.message}</span>
              )}
            </div>

            <div className="auth-field">
              <label className="auth-label">Capacity</label>
              <input
                type="number"
                {...register('capacity')}
                className={'auth-input' + (errors.capacity ? ' has-error' : '')}
                placeholder="10"
                min="1"
              />
              {errors.capacity && (
                <span className="auth-field-error">{errors.capacity.message}</span>
              )}
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-label">
              Description <span className="auth-label-optional">Optional</span>
            </label>
            <textarea
              {...register('description')}
              className="auth-input"
              rows={2}
              placeholder="Brief description of this facility"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Slot-based settings */}
          {isSlotType && (
            <>
              <div className="auth-field-row">
                <div className="auth-field">
                  <label className="auth-label">Slot Duration (min)</label>
                  <input
                    type="number"
                    {...register('slotDurationMinutes')}
                    className="auth-input"
                    placeholder="60"
                  />
                </div>

                <div className="auth-field">
                  <label className="auth-label">Advance Booking Days</label>
                  <input
                    type="number"
                    {...register('advanceBookingDays')}
                    className="auth-input"
                    placeholder="7"
                  />
                </div>

                <div className="auth-field">
                  <label className="auth-label">Cancellation (hr)</label>
                  <input
                    type="number"
                    {...register('cancellationHours')}
                    className="auth-input"
                    placeholder="2"
                  />
                </div>
              </div>

              {/* Pricing Tiers */}
              <div className="auth-field">
                <label className="auth-label">
                  Pricing Tiers
                  <button type="button" className="btn btn-ghost btn-sm" onClick={addPricingTier}>
                    + Add Tier
                  </button>
                </label>

                {pricingTiers.length === 0 && (
                  <p className="text-muted text-sm">
                    No tiers added. A default rate will be used.
                  </p>
                )}

                {pricingTiers.map((tier, i) => (
                  <div key={i} className="pricing-tier-row">
                    <input
                      className="auth-input"
                      placeholder="Label (e.g. Peak)"
                      value={tier.label}
                      onChange={(e) => updateTier(i, 'label', e.target.value)}
                    />
                    <input
                      className="auth-input"
                      type="time"
                      value={tier.from}
                      onChange={(e) => updateTier(i, 'from', e.target.value)}
                    />
                    <input
                      className="auth-input"
                      type="time"
                      value={tier.to}
                      onChange={(e) => updateTier(i, 'to', e.target.value)}
                    />
                    <input
                      className="auth-input"
                      type="number"
                      placeholder="Price"
                      value={tier.price}
                      onChange={(e) => updateTier(i, 'price', Number(e.target.value))}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeTier(i)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Day Pass */}
          {isDayPassType && (
            <div className="auth-field">
              <label className="auth-label">Day Pass Price (Rs.)</label>
              <input
                type="number"
                {...register('dayPassPrice')}
                className="auth-input"
                placeholder="300"
              />
            </div>
          )}

          {/* Swimming Ticket Pricing */}
          {isSwimming && (
            <div className="auth-field">
              <label className="auth-label">
                Ticket Pricing
                <button type="button" className="btn btn-ghost btn-sm" onClick={addTicketTier}>
                  + Add Ticket
                </button>
              </label>

              {ticketPricing.map((tier, i) => (
                <div key={i} className="pricing-tier-row">
                  <select
                    className="auth-input"
                    value={tier.category}
                    onChange={(e) => updateTicket(i, 'category', e.target.value)}
                  >
                    <option value="child">Child</option>
                    <option value="student">Student</option>
                    <option value="adult">Adult</option>
                  </select>
                  <input
                    type="number"
                    className="auth-input"
                    placeholder="Price"
                    value={tier.price}
                    onChange={(e) => updateTicket(i, 'price', Number(e.target.value))}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeTicket(i)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Saving...' : (isEdit ? 'Update Facility' : 'Create Facility')}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default FacilityFormModal
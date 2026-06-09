import { useState, useEffect } from 'react'
import { useForm }             from 'react-hook-form'
import { yupResolver }         from '@hookform/resolvers/yup'
import * as yup                from 'yup'
import toast                   from 'react-hot-toast'
import { createPlanApi, updatePlanApi } from '../services/membership.api'
import {
  CloseIcon, PlusIcon, TrashIcon, CheckIcon,
  FutsalIcon, GymIcon, SwimmingIcon, CardioIcon, ZumbaIcon,
} from './MembershipIcons.jsx'

// ─── Config ───────────────────────────────────────────────────────────────────

const FACILITY_TYPES = [
  { value: 'futsal',   label: 'Futsal',   Icon: FutsalIcon   },
  { value: 'gym',      label: 'Gym',      Icon: GymIcon      },
  { value: 'swimming', label: 'Swimming', Icon: SwimmingIcon },
  { value: 'cardio',   label: 'Cardio',   Icon: CardioIcon   },
  { value: 'zumba',    label: 'Zumba',    Icon: ZumbaIcon    },
]

const schema = yup.object({
  name                : yup.string().min(2).max(100).required('Plan name is required'),
  planType            : yup.string().oneOf(['monthly','quarterly','yearly']).required(),
  price               : yup.number().min(0).required('Price is required'),
  description         : yup.string().max(500).optional(),
  maxFreezeDaysPerYear: yup.number().min(0).max(90).nullable()
    .transform((v) => (isNaN(v) ? null : v)),
})

// ─── Main Component ───────────────────────────────────────────────────────────

const PlanFormModal = ({ plan, onClose, onSaved }) => {
  const isEdit = !!plan

  const [isLoading,    setIsLoading]    = useState(false)
  const [selectedFacs, setSelectedFacs] = useState(plan?.facilityTypes ?? [])
  const [features,     setFeatures]     = useState(
    plan?.features?.length ? plan.features : ['']
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name                : plan?.name                ?? '',
      planType            : plan?.planType            ?? 'monthly',
      price               : plan?.price               ?? 0,
      description         : plan?.description         ?? '',
      maxFreezeDaysPerYear: plan?.maxFreezeDaysPerYear ?? 30,
    },
  })

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const toggleFacility = (type) =>
    setSelectedFacs((prev) =>
      prev.includes(type) ? prev.filter((f) => f !== type) : [...prev, type]
    )

  const updateFeature = (i, v) => {
    const next = [...features]; next[i] = v; setFeatures(next)
  }

  const addFeature    = () => setFeatures([...features, ''])
  const removeFeature = (i) => setFeatures(features.filter((_, idx) => idx !== i))

  const onSubmit = async (data) => {
    if (!selectedFacs.length) {
      toast.error('Select at least one facility')
      return
    }

    setIsLoading(true)
    try {
      const payload = {
        ...data,
        facilityTypes: selectedFacs,
        features     : features.filter((f) => f.trim().length > 0),
      }

      if (isEdit) {
        await updatePlanApi(plan._id, payload)
        toast.success('Plan updated')
      } else {
        await createPlanApi(payload)
        toast.success('Plan created')
      }

      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to save plan')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mem-modal-overlay" onClick={onClose}>
      <div
        className="mem-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="mem-modal-handle" />

        {/* ── Header ── */}
        <div className="mem-modal-head">
          <div>
            <div className="mem-modal-title">
              {isEdit ? `Edit — ${plan.name}` : 'Create Plan'}
            </div>
            <div className="mem-modal-subtitle">
              {isEdit
                ? 'Update plan details, pricing, and facilities'
                : 'Configure a new membership plan for your members'
              }
            </div>
          </div>
          <button
            className="mem-modal-close"
            onClick={onClose}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ── Body ── */}
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'contents' }}>
          <div className="mem-modal-body">

            {/* ── Section: Basic ── */}
            <div className="mem-section-divider">
              <span className="mem-section-title">Plan Details</span>
              <div className="mem-section-line" />
            </div>

            <div className="mem-grid-2">
              <div className="mem-field">
                <label className="mem-label">
                  Plan Name *
                  {errors.name && (
                    <span className="mem-error">{errors.name.message}</span>
                  )}
                </label>
                <input
                  {...register('name')}
                  className={`mem-input${errors.name ? ' error' : ''}`}
                  placeholder="Monthly Gym"
                  autoFocus
                />
              </div>

              <div className="mem-field">
                <label className="mem-label">Duration *</label>
                <select
                  {...register('planType')}
                  className="mem-input mem-select"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>

            <div className="mem-grid-2">
              <div className="mem-field">
                <label className="mem-label">
                  Price *
                  <span className="mem-label-hint">Rs.</span>
                </label>
                <input
                  type="number"
                  {...register('price')}
                  className={`mem-input${errors.price ? ' error' : ''}`}
                  placeholder="2500"
                  min="0"
                />
                {errors.price && (
                  <span className="mem-error">{errors.price.message}</span>
                )}
              </div>

              <div className="mem-field">
                <label className="mem-label">
                  Max Freeze Days
                  <span className="mem-label-hint">per year</span>
                </label>
                <input
                  type="number"
                  {...register('maxFreezeDaysPerYear')}
                  className="mem-input"
                  placeholder="30"
                  min="0"
                  max="90"
                />
              </div>
            </div>

            <div className="mem-field">
              <label className="mem-label">
                Description
                <span className="mem-label-hint">Optional</span>
              </label>
              <textarea
                {...register('description')}
                className="mem-input mem-textarea"
                rows={2}
                placeholder="Short description visible to members…"
              />
            </div>

            {/* ── Section: Facilities ── */}
            <div className="mem-section-divider">
              <span className="mem-section-title">Included Facilities</span>
              <div className="mem-section-line" />
            </div>

            <div className="mem-field">
              <div className="plan-facility-grid">
                {FACILITY_TYPES.map(({ value, label, Icon }) => {
                  const selected = selectedFacs.includes(value)
                  return (
                    <button
                      key={value}
                      type="button"
                      className={`plan-facility-pick${selected ? ' selected' : ''}`}
                      onClick={() => toggleFacility(value)}
                    >
                      <div className="plan-facility-pick-icon">
                        <Icon />
                      </div>
                      {label}
                    </button>
                  )
                })}
              </div>
              {selectedFacs.length === 0 && (
                <span className="mem-error" style={{ marginTop: 4 }}>
                  Select at least one facility
                </span>
              )}
            </div>

            {/* ── Section: Features ── */}
            <div className="mem-section-divider">
              <span className="mem-section-title">Features</span>
              <div className="mem-section-line" />
              <button
                type="button"
                className="mem-btn mem-btn-ghost mem-btn-sm"
                onClick={addFeature}
              >
                <PlusIcon />
                Add
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {features.map((feat, i) => (
                <div key={i} className="mem-feature-row">
                  <input
                    className="mem-input"
                    placeholder="e.g. Unlimited access"
                    value={feat}
                    onChange={(e) => updateFeature(i, e.target.value)}
                  />
                  <button
                    type="button"
                    className="mem-btn mem-btn-danger mem-btn-sm"
                    onClick={() => removeFeature(i)}
                    style={{ flexShrink: 0 }}
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}

              {features.length === 0 && (
                <p style={{ fontSize: 12, color: 'var(--mem-text-4)', margin: 0 }}>
                  No features added — members will see a basic plan card.
                </p>
              )}
            </div>

          </div>

          {/* ── Footer ── */}
          <div className="mem-modal-foot">
            <button
              type="button"
              className="mem-btn mem-btn-ghost"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="mem-btn mem-btn-primary"
              disabled={isLoading}
              style={{ minWidth: 120 }}
            >
              {isLoading
                ? 'Saving…'
                : isEdit ? 'Update Plan' : 'Create Plan'
              }
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default PlanFormModal
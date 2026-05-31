import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import { createPlanApi, updatePlanApi } from '../services/membership.api'

const FACILITY_TYPES = [
  { value: 'futsal',   label: 'Futsal'   },
  { value: 'gym',      label: 'Gym'      },
  { value: 'swimming', label: 'Swimming' },
  { value: 'cardio',   label: 'Cardio'   },
  { value: 'zumba',    label: 'Zumba'    },
]

const schema = yup.object({
  name                : yup.string().min(2).max(100).required('Plan name is required'),
  planType            : yup.string().oneOf(['monthly','quarterly','yearly']).required(),
  price               : yup.number().min(0).required('Price is required'),
  description         : yup.string().max(500),
  maxFreezeDaysPerYear: yup.number().min(0).max(90).nullable(),
})

const PlanFormModal = ({ plan, onClose, onSaved }) => {
  const isEdit = !!plan
  const [isLoading, setIsLoading]               = useState(false)
  const [selectedFacilities, setSelectedFacilities] = useState(plan?.facilityTypes ?? [])
  const [features, setFeatures]                 = useState(plan?.features ?? [''])

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name                : plan?.name                ?? '',
      planType            : plan?.planType            ?? 'monthly',
      price               : plan?.price               ?? 0,
      description         : plan?.description         ?? '',
      maxFreezeDaysPerYear: plan?.maxFreezeDaysPerYear ?? 30,
    },
  })

  const toggleFacility = (type) => {
    setSelectedFacilities((prev) =>
      prev.includes(type) ? prev.filter((f) => f !== type) : [...prev, type]
    )
  }

  const updateFeature = (i, value) => {
    const updated = [...features]
    updated[i] = value
    setFeatures(updated)
  }

  const addFeature   = () => setFeatures([...features, ''])
  const removeFeature = (i) => setFeatures(features.filter((_, idx) => idx !== i))

  const onSubmit = async (data) => {
    if (selectedFacilities.length === 0) {
      toast.error('Select at least one facility')
      return
    }

    setIsLoading(true)
    try {
      const payload = {
        ...data,
        facilityTypes: selectedFacilities,
        features    : features.filter((f) => f.trim().length > 0),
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
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        <h3 className="modal-title">{isEdit ? 'Edit Plan' : 'Create Plan'}</h3>

        <form onSubmit={handleSubmit(onSubmit)}>

          <div className="auth-field-row">
            <div className="auth-field">
              <label className="auth-label">Plan Name</label>
              <input
                {...register('name')}
                className={'auth-input' + (errors.name ? ' has-error' : '')}
                placeholder="Monthly Gym"
              />
              {errors.name && <span className="auth-field-error">{errors.name.message}</span>}
            </div>

            <div className="auth-field">
              <label className="auth-label">Duration</label>
              <select
                {...register('planType')}
                className="auth-input"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          <div className="auth-field-row">
            <div className="auth-field">
              <label className="auth-label">Price (Rs.)</label>
              <input
                type="number"
                {...register('price')}
                className={'auth-input' + (errors.price ? ' has-error' : '')}
                placeholder="2500"
              />
              {errors.price && <span className="auth-field-error">{errors.price.message}</span>}
            </div>

            <div className="auth-field">
              <label className="auth-label">Max Freeze Days/Year</label>
              <input
                type="number"
                {...register('maxFreezeDaysPerYear')}
                className="auth-input"
                placeholder="30"
              />
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-label">Description</label>
            <textarea
              {...register('description')}
              className="auth-input"
              rows={2}
              placeholder="Short description"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Facility Selection */}
          <div className="auth-field">
            <label className="auth-label">Included Facilities</label>
            <div className="plan-facility-grid">
              {FACILITY_TYPES.map((ft) => (
                <div
                  key={ft.value}
                  className={'plan-facility-pick' + (selectedFacilities.includes(ft.value) ? ' selected' : '')}
                  onClick={() => toggleFacility(ft.value)}
                >
                  {ft.label}
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="auth-field">
            <label className="auth-label">
              Features
              <button type="button" className="btn btn-ghost btn-sm" onClick={addFeature}>
                + Add
              </button>
            </label>
            {features.map((feat, i) => (
              <div key={i} className="flex flex-gap-2" style={{ marginBottom: '8px' }}>
                <input
                  className="auth-input"
                  placeholder="e.g. Unlimited access"
                  value={feat}
                  onChange={(e) => updateFeature(i, e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeFeature(i)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Saving...' : (isEdit ? 'Update Plan' : 'Create Plan')}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default PlanFormModal
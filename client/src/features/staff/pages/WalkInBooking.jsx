import { useState, useEffect } from 'react'
import { useNavigate }   from 'react-router-dom'
import toast             from 'react-hot-toast'
import DashboardShell    from '../../../components/layout/DashboardShell'
import axiosInstance     from '../../../services/axiosInstance'
import {
  WalkInIcon, TicketIcon, CashIcon, UserIcon,
  PhoneIcon, getFacilityIcon, CheckCircleIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

const fmtMoney = (n) => `Rs ${Number(n ?? 0).toLocaleString('en-IN')}`

const WalkInBooking = () => {
  const navigate = useNavigate()

  const [facilities, setFacilities] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    name      : '',
    phone     : '',
    facilityId: '',
    numTickets: 1,
  })

  useEffect(() => {
    axiosInstance.get('/facilities')
      .then((res) => {
        const data = res.data?.data
        const list = Array.isArray(data) ? data : data?.facilities ?? []
        setFacilities(list)
        if (list.length > 0) {
          setForm((f) => ({ ...f, facilityId: list[0]._id }))
        }
      })
      .catch(() => setFacilities([]))
      .finally(() => setLoading(false))
  }, [])

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  const selectedFacility = facilities.find((f) => f._id === form.facilityId)
  const pricePerTicket   = selectedFacility?.dayPassPrice
                        ?? selectedFacility?.ticketPricing?.[0]?.price
                        ?? selectedFacility?.pricingTiers?.[0]?.price
                        ?? 0
  const total            = pricePerTicket * form.numTickets

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim())   return toast.error('Name is required')
    if (!form.facilityId)    return toast.error('Select a facility')
    if (form.numTickets < 1) return toast.error('At least 1 ticket required')

    setSubmitting(true)
    try {
      try {
        await axiosInstance.post('/walkins', {
          name          : form.name.trim(),
          phone         : form.phone.trim(),
          facilityId    : form.facilityId,
          numberOfPeople: form.numTickets,
          paymentMethod : 'cash',
        })
      } catch {
        await axiosInstance.post('/bookings', {
          facilityId    : form.facilityId,
          bookingType   : 'walkin',
          walkInName    : form.name.trim(),
          walkInPhone   : form.phone.trim(),
          numberOfPeople: form.numTickets,
          paymentMethod : 'cash',
          amountPaid    : total,
        })
      }

      toast.success(`Walk-in booked! ${fmtMoney(total)} collected`)

      setForm({
        name      : '',
        phone     : '',
        facilityId: facilities[0]?._id ?? '',
        numTickets: 1,
      })
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Walk-in failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Walk-in Booking</h1>
              <p className="st-subtitle">
                Quick booking for drop-in customers paying cash
              </p>
            </div>
          </div>

          <div className="st-walkin-wrap">
            <form onSubmit={handleSubmit} className="st-walkin-card">

              {/* Header */}
              <div className="st-walkin-header">
                <h2>Customer Details</h2>
                <p>Enter the walk-in customer's basic info</p>
              </div>

              {/* Body */}
              <div className="st-walkin-body">

                {/* Name + Phone — side by side */}
                <div className="st-walkin-grid-2">
                  <div className="st-walkin-field">
                    <label className="st-walkin-label">
                      <UserIcon />
                      <span>Customer Name *</span>
                    </label>
                    <input
                      type="text"
                      className="st-walkin-input"
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      placeholder="John Doe"
                      required
                      autoFocus
                    />
                  </div>

                  <div className="st-walkin-field">
                    <label className="st-walkin-label">
                      <PhoneIcon />
                      <span>Phone</span>
                      <span className="st-walkin-label-opt">Optional</span>
                    </label>
                    <input
                      type="tel"
                      className="st-walkin-input"
                      value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      placeholder="+977 98XXXXXXXX"
                    />
                  </div>
                </div>

                {/* Facility picker */}
                <div className="st-walkin-field">
                  <label className="st-walkin-label">
                    <span>Select Facility *</span>
                  </label>

                  {loading ? (
                    <div className="st-checkin-facility-grid">
                      {[0,1,2].map((i) => (
                        <div
                          key={i}
                          className="st-skeleton-row"
                          style={{ height: 80, borderRadius: 12 }}
                        />
                      ))}
                    </div>
                  ) : facilities.length === 0 ? (
                    <div className="st-modal-error">
                      <p>No facilities available. Contact the owner to set up facilities.</p>
                    </div>
                  ) : (
                    <div className="st-checkin-facility-grid">
                      {facilities.map((f) => {
                        const Icon       = getFacilityIcon(f.type)
                        const isSelected = form.facilityId === f._id
                        return (
                          <button
                            key={f._id}
                            type="button"
                            className={`st-checkin-facility${isSelected ? ' is-selected' : ''}`}
                            onClick={() => set('facilityId', f._id)}
                          >
                            <div className="st-checkin-facility-icon">
                              <Icon />
                            </div>
                            <span className="st-checkin-facility-name">
                              {f.name}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Number of tickets */}
                <div className="st-walkin-field">
                  <label className="st-walkin-label">
                    <TicketIcon />
                    <span>Number of People</span>
                  </label>
                  <div className="st-counter">
                    <button
                      type="button"
                      className="st-counter-btn"
                      onClick={() => set('numTickets', Math.max(1, form.numTickets - 1))}
                      disabled={form.numTickets <= 1}
                    >
                      −
                    </button>
                    <span className="st-counter-value">{form.numTickets}</span>
                    <button
                      type="button"
                      className="st-counter-btn"
                      onClick={() => set('numTickets', form.numTickets + 1)}
                    >
                      +
                    </button>
                    <span className="st-counter-hint">
                      × {fmtMoney(pricePerTicket)} each
                    </span>
                  </div>
                </div>

                {/* Summary */}
                <div className="st-walkin-summary">
                  <div className="st-walkin-summary-row">
                    <span>Facility</span>
                    <strong>{selectedFacility?.name ?? '—'}</strong>
                  </div>
                  <div className="st-walkin-summary-row">
                    <span>Per ticket</span>
                    <strong>{fmtMoney(pricePerTicket)}</strong>
                  </div>
                  <div className="st-walkin-summary-row">
                    <span>Quantity</span>
                    <strong>{form.numTickets} ticket{form.numTickets > 1 ? 's' : ''}</strong>
                  </div>
                  <div className="st-walkin-total">
                    <span>Total to collect (cash)</span>
                    <strong>{fmtMoney(total)}</strong>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="st-walkin-footer">
                <button
                  type="submit"
                  className="st-btn st-btn-success"
                  disabled={submitting || !form.name.trim() || total === 0}
                  style={{ minWidth: 220, height: 42 }}
                >
                  <CheckCircleIcon />
                  {submitting
                    ? 'Processing…'
                    : `Confirm & Collect ${fmtMoney(total)}`
                  }
                </button>
              </div>

            </form>
          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default WalkInBooking
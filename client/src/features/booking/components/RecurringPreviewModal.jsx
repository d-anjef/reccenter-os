import { CloseIcon, CheckCircleIcon, AlertIcon } from './BookingIcons'

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short',
  })

const SKIP_REASONS = {
  closed       : 'Center closed',
  event        : 'Facility reserved',
  outside_hours: 'Outside hours',
  booked       : 'Already booked',
  no_price     : 'No price set',
}

const RecurringPreviewModal = ({
  preview,
  paymentMethod,
  advance,
  onClose,
  onConfirm,
  loading,
}) => {
  const {
    eligibleSessions = [],
    skippedSessions  = [],
    totalEligible    = 0,
    totalSkipped     = 0,
    subtotal         = 0,
    discountPercent  = 10,
    discountAmount   = 0,
    finalAmount      = 0,
    side,
    startTime,
  } = preview

  const isCash = paymentMethod === 'cash'
  const dueAtVenue = isCash ? finalAmount - advance : 0

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1500,
        background: 'rgba(0,0,0,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 16,
          maxWidth: 640, width: '100%',
          maxHeight: '90vh',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
        }}
      >

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid #e5e5e5',
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0a0a0a' }}>
              Confirm Recurring Booking
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#737373' }}>
              Review sessions and total before booking
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              width: 32, height: 32, borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#737373',
            }}
          >
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

          {/* Summary stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: 10, marginBottom: 20,
          }}>
            <StatCard label="Sessions" value={totalEligible} color="#0a0a0a" />
            {totalSkipped > 0 && (
              <StatCard label="Skipped" value={totalSkipped} color="#dc2626" />
            )}
            {side && (
              <StatCard label="Side" value={side.label} color="#16a34a" small />
            )}
            <StatCard label="Time" value={startTime} color="#0a0a0a" small />
          </div>

          {/* Eligible sessions */}
          {eligibleSessions.length > 0 && (
            <section style={{ marginBottom: 20 }}>
              <div style={{
  display: 'flex', alignItems: 'center', gap: 6,
  marginBottom: 8, fontSize: 12, fontWeight: 700,
  color: '#15803d', textTransform: 'uppercase',
  letterSpacing: '0.05em',
}}>
  <span style={{ display: 'inline-flex', width: 14, height: 14, flexShrink: 0 }}>
    <CheckCircleIcon />
  </span>
  {totalEligible} sessions will be booked
</div>
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #86efac',
                borderRadius: 10,
                maxHeight: 200, overflowY: 'auto',
              }}>
                {eligibleSessions.map((s, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderBottom: i < eligibleSessions.length - 1 ? '1px solid #bbf7d0' : 'none',
                    fontSize: 13,
                  }}>
                    <span style={{ color: '#15803d', fontWeight: 500 }}>
                      {fmtDate(s.date)}
                    </span>
                    <span style={{ color: '#166534', fontWeight: 700 }}>
                      Rs {s.price.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Skipped sessions */}
          {skippedSessions.length > 0 && (
            <section style={{ marginBottom: 20 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                marginBottom: 8, fontSize: 12, fontWeight: 700,
                color: '#dc2626', textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>
                <AlertIcon /> {totalSkipped} sessions will be skipped
              </div>
              <div style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: 10,
                maxHeight: 160, overflowY: 'auto',
              }}>
                {skippedSessions.map((s, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderBottom: i < skippedSessions.length - 1 ? '1px solid #fecaca' : 'none',
                    fontSize: 13,
                  }}>
                    <span style={{ color: '#991b1b' }}>{fmtDate(s.date)}</span>
                    <span style={{ color: '#dc2626', fontSize: 12, fontWeight: 500 }}>
                      {SKIP_REASONS[s.reason] ?? s.reason}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Price breakdown */}
          <div style={{
            background: '#fafafa',
            border: '1px solid #e5e5e5',
            borderRadius: 10,
            padding: 14,
          }}>
            <PriceRow label={`${totalEligible} sessions subtotal`} value={`Rs ${subtotal.toLocaleString()}`} />
            {discountAmount > 0 && (
              <PriceRow
                label={`Recurring discount (${discountPercent}%)`}
                value={`− Rs ${discountAmount.toLocaleString()}`}
                color="#16a34a"
              />
            )}
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '10px 0 0', marginTop: 8,
              borderTop: '1px solid #e5e5e5',
              fontSize: 15, fontWeight: 800, color: '#0a0a0a',
            }}>
              <span>Total</span>
              <span>Rs {finalAmount.toLocaleString()}</span>
            </div>

            {isCash && (
              <div style={{
                marginTop: 12,
                padding: '10px 12px',
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: 8,
                fontSize: 12,
                color: '#92400e',
              }}>
                <strong>Advance today:</strong> Rs {advance.toLocaleString()}<br/>
                <strong>Per session at venue:</strong> Rs {(dueAtVenue / totalEligible).toFixed(0).toLocaleString()} × {totalEligible}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', gap: 10,
          padding: 16, borderTop: '1px solid #e5e5e5',
        }}>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            style={{
              flex: 1, padding: '11px 16px',
              background: '#fff',
              border: '1.5px solid #d4d4d4',
              borderRadius: 8, cursor: 'pointer',
              fontSize: 13, fontWeight: 600, color: '#404040',
              fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || totalEligible === 0}
            style={{
              flex: 2, padding: '11px 16px',
              background: totalEligible === 0 ? '#a3a3a3' : '#0a0a0a',
              color: '#fff', border: 'none',
              borderRadius: 8, cursor: totalEligible === 0 ? 'not-allowed' : 'pointer',
              fontSize: 13, fontWeight: 700,
              fontFamily: 'inherit',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading
              ? 'Creating booking…'
              : totalEligible === 0
                ? 'No sessions available'
                : `Confirm · Rs ${(isCash ? advance : finalAmount).toLocaleString()}`
            }
          </button>
        </div>
      </div>
    </div>
  )
}

const StatCard = ({ label, value, color, small }) => (
  <div style={{
    background: '#f5f5f5',
    borderRadius: 10,
    padding: '10px 12px',
    textAlign: 'center',
  }}>
    <div style={{
      fontSize: small ? 14 : 20, fontWeight: 800,
      color, letterSpacing: '-0.02em',
    }}>
      {value}
    </div>
    <div style={{
      fontSize: 10, fontWeight: 700,
      color: '#737373', textTransform: 'uppercase',
      letterSpacing: '0.06em', marginTop: 2,
    }}>
      {label}
    </div>
  </div>
)

const PriceRow = ({ label, value, color = '#404040' }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between',
    padding: '5px 0', fontSize: 13,
  }}>
    <span style={{ color: '#737373' }}>{label}</span>
    <span style={{ color, fontWeight: 600 }}>{value}</span>
  </div>
)

export default RecurringPreviewModal